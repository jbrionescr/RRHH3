const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Area = require('./Area');
const Company = require('./Company');

const SurveyResponse = sequelize.define('SurveyResponse', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  tenure: {
    type: DataTypes.STRING, // e.g., '0-1 year', '1-3 years', '3-5 years', '5+ years'
    allowNull: false,
  },
  enps_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 10
    }
  },
  enps_category: {
    type: DataTypes.ENUM('Promotor', 'Neutro', 'Detractor'),
    allowNull: false,
  },
  leadership_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  communication_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  growth_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  benefits_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  environment_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  balance_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  open_question_1: {
    type: DataTypes.TEXT, // "What do you value most?"
    allowNull: true,
  },
  open_question_2: {
    type: DataTypes.TEXT, // "What would you change or improve?"
    allowNull: true,
  },
  answers: {
    type: DataTypes.TEXT, // JSON string representing the 83 answers
    allowNull: true,
  }
}, {
  timestamps: true,
});

// Relationships
Area.hasMany(SurveyResponse, { foreignKey: 'area_id' });
SurveyResponse.belongsTo(Area, { foreignKey: 'area_id' });

Company.hasMany(SurveyResponse, { foreignKey: 'company_id' });
SurveyResponse.belongsTo(Company, { foreignKey: 'company_id' });

module.exports = SurveyResponse;
