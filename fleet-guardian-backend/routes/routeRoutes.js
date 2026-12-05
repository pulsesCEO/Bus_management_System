// routes/routeRoutes.js
const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');

// Line 5 is likely here. It expects routeController.getRoutes to exist.
router.get('/', routeController.getRoutes);
router.post('/', routeController.createRoute);

// New route to add a stop to a specific route
router.post('/:routeId/stops', routeController.addStopToRoute);

module.exports = router;