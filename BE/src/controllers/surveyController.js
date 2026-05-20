const { SurveyResponse } = require('../models');

exports.submitSurvey = async (req, res) => {
  try {
    const {
      area_id,
      company_id,
      tenure,
      enps_score,
      leadership_score,
      communication_score,
      growth_score,
      benefits_score,
      environment_score,
      balance_score,
      open_question_1,
      open_question_2,
      answers
    } = req.body;

    // Calculate eNPS Category
    let enps_category = 'Neutro';
    if (enps_score >= 9) {
      enps_category = 'Promotor';
    } else if (enps_score <= 6) {
      enps_category = 'Detractor';
    }

    const response = await SurveyResponse.create({
      area_id,
      company_id,
      tenure,
      enps_score,
      enps_category,
      leadership_score,
      communication_score,
      growth_score,
      benefits_score,
      environment_score,
      balance_score,
      open_question_1,
      open_question_2,
      answers: typeof answers === 'object' ? JSON.stringify(answers) : answers
    });

    res.status(201).json({ message: 'Survey submitted successfully', response });
  } catch (error) {
    console.error('Error submitting survey:', error);
    res.status(500).json({ error: 'Error submitting survey' });
  }
};
