const { Company } = require('../models');

exports.getAllCompanies = async (req, res) => {
  try {
    const companies = await Company.findAll();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching companies' });
  }
};

exports.createCompany = async (req, res) => {
  try {
    const { name } = req.body;
    const newCompany = await Company.create({ name });
    res.status(201).json(newCompany);
  } catch (error) {
    res.status(500).json({ error: 'Error creating company' });
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const company = await Company.findByPk(id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    
    company.name = name;
    await company.save();
    res.json(company);
  } catch (error) {
    res.status(500).json({ error: 'Error updating company' });
  }
};

exports.deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await Company.findByPk(id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    
    await company.destroy();
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting company' });
  }
};
