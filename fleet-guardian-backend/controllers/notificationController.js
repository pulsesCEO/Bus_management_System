const Notification = require('../models/Notification');
const { v4: uuidv4 } = require('uuid'); // Assuming you use uuid for IDs

// Get Notification History (For the screen in your screenshot)
exports.getNotifications = async (req, res) => {
  try {
    // In a real app, filter by tenantId from req.user
    const logs = await Notification.findAll({
      order: [['sentAt', 'DESC']] // Newest first
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send a Notification (Manual broadcast or Automated trigger)
exports.sendNotification = async (req, res) => {
  try {
    const { 
      recipientName, 
      recipientPhone, 
      recipientType, 
      channel, 
      message, 
      studentId, 
      routeId 
    } = req.body;

    // 1. Create the initial log in the database (Status: Pending)
    const newNotification = await Notification.create({
      id: uuidv4(),
      recipientName,
      recipientPhone,
      recipientType,
      channel,
      message,
      studentId,
      routeId,
      status: 'Pending'
    });

    // 2. INTEGRATION LOGIC GOES HERE
    // This is where you call Twilio / WhatsApp API
    try {
      // Example pseudo-code:
      // if (channel === 'WhatsApp') {
      //    await whatsappService.send(recipientPhone, message);
      // } else {
      //    await smsService.send(recipientPhone, message);
      // }
      
      // Simulating success for now:
      newNotification.status = 'Delivered';
      await newNotification.save();

      return res.status(201).json(newNotification);

    } catch (integrationError) {
      // If the third-party API fails (e.g., invalid number)
      newNotification.status = 'Failed';
      newNotification.errorMessage = integrationError.message;
      await newNotification.save();

      return res.status(500).json({ 
        error: 'Failed to send via gateway', 
        details: newNotification 
      });
    }

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Retry a Failed Message (The button on your UI)
exports.retryNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const failedLog = await Notification.findByPk(id);

    if (!failedLog) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    // Attempt to resend
    // ... integration logic here ...

    failedLog.status = 'Delivered';
    failedLog.errorMessage = null;
    await failedLog.save();

    res.json(failedLog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};