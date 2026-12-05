// controllers/vehicleController.js
const Vehicle = require('../models/Vehicle');

// GET all vehicles
exports.getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.findAll();
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST a new vehicle
exports.addVehicle = async (req, res) => {
  try {
    const newVehicle = await Vehicle.create(req.body);
    res.status(201).json(newVehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}; 


// UPDATE a vehicle (Edit or Toggle Maintenance)
exports.updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await Vehicle.update(req.body, {
      where: { id: id }
    });
    
    if (updated) {
      const updatedVehicle = await Vehicle.findByPk(id);
      return res.status(200).json(updatedVehicle);
    }
    throw new Error('Vehicle not found');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE a vehicle
exports.deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Vehicle.destroy({
      where: { id: id }
    });
    
    if (deleted) {
      return res.status(200).json({ message: 'Vehicle deleted successfully' });
    }
    throw new Error('Vehicle not found');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};