const { SurveyResponse } = require('../models');
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

exports.generateAnalysis = async (req, res) => {
  try {
    const responses = await SurveyResponse.findAll({
      attributes: ['open_question_1', 'open_question_2'],
      where: {
        // We only want responses that have at least one text answer
      }
    });

    const texts = responses.map(r => 
      `Valorado: ${r.open_question_1 || 'N/A'} | Mejoras: ${r.open_question_2 || 'N/A'}`
    ).filter(t => t.length > 30); // Filter out empty or very short ones

    if (texts.length === 0) {
      return res.json({ analysis: "No hay suficientes comentarios para analizar." });
    }

    const prompt = `Analiza los siguientes comentarios de una encuesta de clima laboral eNPS. 
Identifica los temas recurrentes en lo que más valoran y lo que mejorarían.
Genera un resumen ejecutivo con hallazgos clave y recomendaciones.
Clasifica los comentarios por categorías (liderazgo, beneficios, ambiente, crecimiento, comunicación).

Comentarios:\n` + texts.join('\n');

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    res.json({
      analysis: completion.choices[0].message.content
    });

  } catch (error) {
    console.error('Error generating AI analysis:', error);
    res.status(500).json({ error: 'Error generating AI analysis' });
  }
};
