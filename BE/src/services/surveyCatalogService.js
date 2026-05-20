const path = require('path');
const XLSX = require('xlsx');

const SURVEY_FILE = path.resolve(__dirname, '../../..', 'Archivos', 'Encuesta Clima 2024.xlsx');

const LIKERT_OPTIONS = [
  'Totalmente en desacuerdo',
  'En desacuerdo',
  'Indiferente',
  'De acuerdo',
  'Totalmente de acuerdo'
];

const SCORE_10_OPTIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

const fieldQuestionMap = [
  {
    field: 'enps_score',
    number: 47,
    question: 'Recomendaría a la empresa entre familiares, amigos(as) y conocidos(as)',
    dimension: 'eNPS',
    type: 'scale10'
  },
  {
    field: 'leadership_score',
    number: 7,
    question: 'Liderazgo y jefatura directa',
    dimension: 'LIDERAZGO',
    type: 'likert'
  },
  {
    field: 'communication_score',
    number: 38,
    question: 'Comunicación interna clara y oportuna',
    dimension: 'COMUNICACIÓN',
    type: 'likert'
  },
  {
    field: 'growth_score',
    number: 29,
    question: 'Oportunidades de crecimiento y desarrollo',
    dimension: 'FORMACIÓN Y DESARROLLO',
    type: 'likert'
  },
  {
    field: 'benefits_score',
    number: 50,
    question: 'Reconocimiento, beneficios y valoración del trabajo',
    dimension: 'RECONOCIMIENTO',
    type: 'likert'
  },
  {
    field: 'environment_score',
    number: 31,
    question: 'Ambiente laboral, colaboración y cultura organizacional',
    dimension: 'TRABAJO EN EQUIPO',
    type: 'likert'
  },
  {
    field: 'balance_score',
    number: 23,
    question: 'Equilibrio trabajo - vida personal',
    dimension: 'ORGANIZACIÓN DEL TRABAJO',
    type: 'likert'
  }
];

function normalize(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function inferQuestionType(options) {
  if (!options.length) return 'open';
  if (options.includes('ABIERTA')) return 'open';
  if (options.every(option => SCORE_10_OPTIONS.includes(option))) return 'scale10';
  if (options.some(option => LIKERT_OPTIONS.includes(option))) return 'likert';
  if (options.length <= 3) return 'binary';
  return 'choice';
}

function parseSheet(sheet, sourceName) {
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  const questions = [];
  let current = null;

  rows.forEach((row) => {
    const first = normalize(row[0]);
    const second = normalize(row[1]);

    if (/^\d+$/.test(first) && second) {
      if (current) questions.push(current);
      current = {
        id: `${sourceName}-${first}`,
        source: sourceName,
        number: Number(first),
        question: second,
        dimension: normalize(row[2]) || 'Sin dimensión',
        subdimension: normalize(row[3]),
        options: []
      };
      return;
    }

    if (current && first && first !== '#' && first !== 'PREGUNTA') {
      current.options.push(first);
    }
  });

  if (current) questions.push(current);

  return questions.map(question => ({
    ...question,
    type: inferQuestionType(question.options)
  }));
}

function getSurveyCatalog() {
  const workbook = XLSX.readFile(SURVEY_FILE);
  const questions = workbook.SheetNames.flatMap(sheetName => parseSheet(workbook.Sheets[sheetName], sheetName));
  const sourceCounts = questions.reduce((acc, question) => {
    acc[question.source] = (acc[question.source] || 0) + 1;
    return acc;
  }, {});
  const dimensions = [...new Set(questions.map(question => question.dimension).filter(Boolean))].sort();

  return {
    sources: [
      ...Object.entries(sourceCounts).map(([name, count]) => ({ name, count, type: 'Excel' })),
      { name: 'Clima Organizacional Avon.pptx.pdf', count: 0, type: 'PDF' },
      { name: 'Clima Organizacional AVON Esmeralda.pptx.pdf', count: 0, type: 'PDF' }
    ],
    dimensions,
    questions,
    mappedFields: fieldQuestionMap
  };
}

module.exports = {
  getSurveyCatalog,
  fieldQuestionMap,
  LIKERT_OPTIONS
};
