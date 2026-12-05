const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

// Get history for the UI
router.get('/', notificationController.getNotifications);

// Dispatch a new message (from the input bar in your UI)
router.post('/send', notificationController.sendNotification);

// Retry a failed message
router.put('/retry/:id', notificationController.retryNotification);

module.exports = router;