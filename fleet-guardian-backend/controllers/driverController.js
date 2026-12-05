const Driver = require('../models/Driver');

exports.getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.findAll();
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addDriver = async (req, res) => {
  try {
    const newDriver = await Driver.create(req.body);
    res.status(201).json(newDriver);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await Driver.update(req.body, { where: { id: id } });
    if (updated) {
      const updatedDriver = await Driver.findByPk(id);
      return res.status(200).json(updatedDriver);
    }
    throw new Error('Driver not found');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Driver.destroy({ where: { id: id } });
    if (deleted) return res.status(200).json({ message: 'Driver deleted' });
    throw new Error('Driver not found');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};