const sequelize = require('../config/database');
const Area = require('./Area');
const Company = require('./Company');
const SurveyResponse = require('./SurveyResponse');

const syncDB = async () => {
  try {
    // force: false, alter: true to update the existing db structure without losing data if possible
    await sequelize.sync({ alter: true });
    console.log('Database synchronized.');
  } catch (error) {
    console.error('Error synchronizing database:', error);
  }
};

module.exports = {
  sequelize,
  Area,
  Company,
  SurveyResponse,
  syncDB,
};
