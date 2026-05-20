const express = require('express');

const areaController = require('../controllers/areaController');
const companyController = require('../controllers/companyController');
const surveyController = require('../controllers/surveyController');
const dashboardController = require('../controllers/dashboardController');
const aiController = require('../controllers/aiController');
const authController = require('../controllers/authController');

const router = express.Router();

// Auth route
router.post('/auth/login', authController.login);

// Areas CRUD
router.get('/areas', areaController.getAllAreas);
router.post('/areas', areaController.createArea);
router.put('/areas/:id', areaController.updateArea);
router.delete('/areas/:id', areaController.deleteArea);

// Companies CRUD (Replacing Positions)
router.get('/companies', companyController.getAllCompanies);
router.post('/companies', companyController.createCompany);
router.put('/companies/:id', companyController.updateCompany);
router.delete('/companies/:id', companyController.deleteCompany);

// Survey Form
router.post('/survey', surveyController.submitSurvey);

// Dashboard Metrics
router.get('/metrics', dashboardController.getMetrics);
router.get('/survey-catalog', dashboardController.getSurveyCatalog);
router.get('/question-analytics', dashboardController.getQuestionAnalytics);
router.post('/survey-chat', dashboardController.chatWithSurveyData);

// AI Analysis
router.get('/ai-analysis', aiController.generateAnalysis);

module.exports = router;
