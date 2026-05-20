const { SurveyResponse, Area, Company } = require('../models');
const { getSurveyCatalog, fieldQuestionMap, LIKERT_OPTIONS } = require('../services/surveyCatalogService');

const dimensionLabels = {
  leadership: 'Liderazgo',
  communication: 'Comunicación',
  growth: 'Crecimiento',
  benefits: 'Reconocimiento y beneficios',
  environment: 'Ambiente y equipo',
  balance: 'Balance vida/trabajo'
};

function buildWhere(query) {
  const whereClause = {};
  if (query.area_id) whereClause.area_id = query.area_id;
  if (query.company_id) whereClause.company_id = query.company_id;
  if (query.tenure) whereClause.tenure = query.tenure;
  return whereClause;
}

function average(values) {
  const numeric = values.map(Number).filter(value => Number.isFinite(value));
  if (!numeric.length) return 0;
  return Number((numeric.reduce((sum, value) => sum + value, 0) / numeric.length).toFixed(2));
}

function distribution(rows, field, labels) {
  const counts = labels.map(label => ({ label, value: 0 }));
  rows.forEach(row => {
    const value = String(row[field]);
    const item = counts.find(count => count.label === value);
    if (item) item.value += 1;
  });
  return counts;
}

function getEnpsCategory(score) {
  const value = Number(score);
  if (value >= 9) return 'Promotor';
  if (value >= 7) return 'Neutro';
  return 'Detractor';
}

exports.getMetrics = async (req, res) => {
  try {
    const whereClause = buildWhere(req.query);

    const responses = await SurveyResponse.findAll({ where: whereClause });
    const total = responses.length;

    if (total === 0) {
      return res.json({
        total: 0,
        enps: 0,
        promoters: 0,
        neutrals: 0,
        detractors: 0,
        dimensions: {}
      });
    }

    let promoters = 0;
    let neutrals = 0;
    let detractors = 0;

    let sumDimensions = {
      leadership: 0,
      communication: 0,
      growth: 0,
      benefits: 0,
      environment: 0,
      balance: 0
    };

    responses.forEach(r => {
      const enpsCategory = getEnpsCategory(r.enps_score);
      if (enpsCategory === 'Promotor') promoters++;
      else if (enpsCategory === 'Neutro') neutrals++;
      else if (enpsCategory === 'Detractor') detractors++;

      sumDimensions.leadership += r.leadership_score;
      sumDimensions.communication += r.communication_score;
      sumDimensions.growth += r.growth_score;
      sumDimensions.benefits += r.benefits_score;
      sumDimensions.environment += r.environment_score;
      sumDimensions.balance += r.balance_score;
    });

    const promotersPercent = (promoters / total) * 100;
    const detractorsPercent = (detractors / total) * 100;
    const enps = Math.round(promotersPercent - detractorsPercent);

    const dimensions = {
      leadership: (sumDimensions.leadership / total).toFixed(2),
      communication: (sumDimensions.communication / total).toFixed(2),
      growth: (sumDimensions.growth / total).toFixed(2),
      benefits: (sumDimensions.benefits / total).toFixed(2),
      environment: (sumDimensions.environment / total).toFixed(2),
      balance: (sumDimensions.balance / total).toFixed(2),
    };

    res.json({
      total,
      enps,
      promoters,
      neutrals,
      detractors,
      dimensions
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ error: 'Error fetching metrics' });
  }
};

exports.getSurveyCatalog = async (req, res) => {
  try {
    res.json(getSurveyCatalog());
  } catch (error) {
    console.error('Error reading survey catalog:', error);
    res.status(500).json({ error: 'Error reading survey catalog' });
  }
};

exports.getQuestionAnalytics = async (req, res) => {
  try {
    const whereClause = buildWhere(req.query);
    const responses = await SurveyResponse.findAll({
      where: whereClause,
      include: [
        { model: Area, attributes: ['id', 'name'] },
        { model: Company, attributes: ['id', 'name'] }
      ]
    });

    const charts = fieldQuestionMap.map(item => {
      const labels = item.type === 'scale10' ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] : ['1', '2', '3', '4', '5'];
      const rows = distribution(responses, item.field, labels);
      const avg = average(responses.map(response => response[item.field]));
      return {
        ...item,
        average: avg,
        total: responses.length,
        options: item.type === 'likert' ? LIKERT_OPTIONS : labels,
        chartData: rows
      };
    });

    const byArea = {};
    const byCompany = {};

    responses.forEach(response => {
      const areaName = response.Area?.name || 'Sin área';
      const companyName = response.Company?.name || 'Sin empresa';
      byArea[areaName] ||= [];
      byCompany[companyName] ||= [];
      byArea[areaName].push(response);
      byCompany[companyName].push(response);
    });

    const buildGroup = (groups) => Object.entries(groups).map(([name, rows]) => ({
      name,
      total: rows.length,
      enps: Math.round(
        (rows.filter(row => getEnpsCategory(row.enps_score) === 'Promotor').length / rows.length) * 100 -
        (rows.filter(row => getEnpsCategory(row.enps_score) === 'Detractor').length / rows.length) * 100
      ),
      liderazgo: average(rows.map(row => row.leadership_score)),
      comunicacion: average(rows.map(row => row.communication_score)),
      crecimiento: average(rows.map(row => row.growth_score)),
      ambiente: average(rows.map(row => row.environment_score))
    }));

    res.json({
      total: responses.length,
      charts,
      byArea: buildGroup(byArea),
      byCompany: buildGroup(byCompany),
      dimensions: Object.entries(dimensionLabels).map(([key, label]) => ({
        key,
        label,
        average: average(responses.map(response => response[`${key}_score`]))
      }))
    });
  } catch (error) {
    console.error('Error fetching question analytics:', error);
    res.status(500).json({ error: 'Error fetching question analytics' });
  }
};

exports.chatWithSurveyData = async (req, res) => {
  try {
    const message = String(req.body?.message || '').toLowerCase();
    const responses = await SurveyResponse.findAll({
      include: [
        { model: Area, attributes: ['id', 'name'] },
        { model: Company, attributes: ['id', 'name'] }
      ]
    });

    if (!responses.length) {
      return res.json({
        answer: 'Todavía no hay respuestas registradas para consultar.',
        suggestions: ['¿Cuántas respuestas hay?', 'Muéstrame las preguntas de liderazgo']
      });
    }

    const wants = {
      area: message.includes('área') || message.includes('area') || message.includes('departamento'),
      company: message.includes('empresa') || message.includes('compañía') || message.includes('compania'),
      leadership: message.includes('liderazgo') || message.includes('jefatura'),
      communication: message.includes('comunic'),
      growth: message.includes('crecimiento') || message.includes('desarrollo'),
      enps: message.includes('enps') || message.includes('recomendar'),
      catalog: message.includes('pregunta') || message.includes('cuestionario') || message.includes('catalogo') || message.includes('catálogo')
    };

    if (wants.catalog) {
      const catalog = getSurveyCatalog();
      const dimension = catalog.dimensions.find(item => message.includes(item.toLowerCase()));
      const questions = catalog.questions
        .filter(question => !dimension || question.dimension === dimension)
        .slice(0, 8)
        .map(question => `${question.number}. ${question.question}`)
        .join('\n');

      return res.json({
        answer: `Encontré ${catalog.questions.length} preguntas en el catálogo. ${dimension ? `Primeras preguntas de ${dimension}:` : 'Primeras preguntas:'}\n${questions}`,
        suggestions: ['Preguntas de liderazgo', 'Preguntas de comunicación', 'Resumen eNPS']
      });
    }

    if (wants.area || wants.company) {
      const groups = responses.reduce((acc, row) => {
        const name = wants.company ? (row.Company?.name || 'Sin empresa') : (row.Area?.name || 'Sin área');
        acc[name] ||= [];
        acc[name].push(row);
        return acc;
      }, {});
      const answer = Object.entries(groups)
        .map(([name, rows]) => {
          const score = average(rows.map(row => row.enps_score));
          return `${name}: ${rows.length} respuestas, eNPS promedio ${score}/10`;
        })
        .join('\n');
      return res.json({
        answer,
        suggestions: ['Comparar áreas', 'Promedio de liderazgo', 'Total de respuestas']
      });
    }

    if (wants.leadership || wants.communication || wants.growth) {
      const field = wants.leadership ? 'leadership_score' : wants.communication ? 'communication_score' : 'growth_score';
      const label = wants.leadership ? 'liderazgo' : wants.communication ? 'comunicación' : 'crecimiento';
      return res.json({
        answer: `El promedio de ${label} es ${average(responses.map(row => row[field]))}/5 con ${responses.length} respuestas registradas.`,
        suggestions: ['Resumen eNPS', 'Datos por área', 'Preguntas del catálogo']
      });
    }

    const promoters = responses.filter(row => getEnpsCategory(row.enps_score) === 'Promotor').length;
    const detractors = responses.filter(row => getEnpsCategory(row.enps_score) === 'Detractor').length;
    const enps = Math.round((promoters / responses.length) * 100 - (detractors / responses.length) * 100);

    res.json({
      answer: `Hay ${responses.length} respuestas. El eNPS global es ${enps}; ${promoters} promotores y ${detractors} detractores. El promedio de recomendación es ${average(responses.map(row => row.enps_score))}/10.`,
      suggestions: ['Datos por área', 'Datos por empresa', 'Promedio de liderazgo']
    });
  } catch (error) {
    console.error('Error chatting with survey data:', error);
    res.status(500).json({ error: 'Error chatting with survey data' });
  }
};
