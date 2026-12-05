const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.STRING, primaryKey: true },
  tenantId: { type: DataTypes.STRING, field: 'tenant_id' },
  
  // Who is receiving it
  recipientName: { type: DataTypes.STRING, field: 'recipient_name' }, // e.g., Priya Sharma, or "Route R-09 Guardians"
  recipientPhone: { type: DataTypes.STRING, field: 'recipient_phone' }, // e.g., +1 555-234-8891
  recipientType: { type: DataTypes.STRING, field: 'recipient_type' }, // 'Parent', 'Driver', 'Group'
  
  // What is being sent
  channel: { type: DataTypes.STRING }, // 'WhatsApp' or 'SMS'
  message: { type: DataTypes.TEXT },
  
  // Context (Optional: links this notification to a student, route, or trip)
  studentId: { type: DataTypes.STRING, field: 'student_id' },
  routeId: { type: DataTypes.STRING, field: 'route_id' },
  
  // Status Tracking
  status: { type: DataTypes.STRING, defaultValue: 'Pending' }, // 'Pending', 'Delivered', 'Failed'
  sentAt: { type: DataTypes.DATE, field: 'sent_at', defaultValue: DataTypes.NOW },
  
  // If it failed, why?
  errorMessage: { type: DataTypes.STRING, field: 'error_message' }

}, { 
  tableName: 'notification_logs', 
  timestamps: false 
});

module.exports = Notification;