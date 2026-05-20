const { Area } = require('../models');

exports.getAllAreas = async (req, res) => {
  try {
    const areas = await Area.findAll();
    res.json(areas);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching areas' });
  }
};

exports.createArea = async (req, res) => {
  try {
    const { name } = req.body;
    const newArea = await Area.create({ name });
    res.status(201).json(newArea);
  } catch (error) {
    res.status(500).json({ error: 'Error creating area' });
  }
};

exports.updateArea = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const area = await Area.findByPk(id);
    if (!area) return res.status(404).json({ error: 'Area not found' });
    
    area.name = name;
    await area.save();
    res.json(area);
  } catch (error) {
    res.status(500).json({ error: 'Error updating area' });
  }
};

exports.deleteArea = async (req, res) => {
  try {
    const { id } = req.params;
    const area = await Area.findByPk(id);
    if (!area) return res.status(404).json({ error: 'Area not found' });
    
    await area.destroy();
    res.json({ message: 'Area deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting area' });
  }
};
