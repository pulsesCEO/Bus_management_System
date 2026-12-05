// routes/vehicleRoutes.js
const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');

router.get('/', vehicleController.getVehicles);
router.post('/', vehicleController.addVehicle); 

router.put('/:id', vehicleController.updateVehicle);    // NEW
router.delete('/:id', vehicleController.deleteVehicle); // NEW

module.exports = router;