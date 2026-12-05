const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Attendance = sequelize.define('Attendance', {
  id: { type: DataTypes.STRING, primaryKey: true },
  tenantId: { type: DataTypes.STRING, field: 'tenant_id' },
  studentId: { type: DataTypes.STRING, field: 'student_id' },
  studentName: { type: DataTypes.STRING, field: 'student_name' },
  status: { type: DataTypes.STRING },
  scanTime: { type: DataTypes.STRING, field: 'scan_time' },
  date: { type: DataTypes.DATEONLY },
  // New specific time columns
  boardedTime: { type: DataTypes.STRING, field: 'boarded_time' },
  droppedTime: { type: DataTypes.STRING, field: 'dropped_time' },
  waitingTime: { type: DataTypes.STRING, field: 'waiting_time' },
  absentTime: { type: DataTypes.STRING, field: 'absent_time' }


}, { 
  tableName: 'attendance_logs', 
  timestamps: false 
});

module.exports = Attendance;