const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Fee = sequelize.define('Fee', {
  id: { type: DataTypes.STRING, primaryKey: true },
  tenantId: { type: DataTypes.STRING, field: 'tenant_id' },
  studentName: { type: DataTypes.STRING, field: 'student_name' },
  admissionNo: { type: DataTypes.STRING, field: 'admission_no' },
  guardianName: { type: DataTypes.STRING, field: 'guardian_name' },
  phone: { type: DataTypes.STRING },
  routeName: { type: DataTypes.STRING, field: 'route_name' },
  amountInr: { type: DataTypes.INTEGER, field: 'amount_inr' },
  dueDate: { type: DataTypes.STRING, field: 'due_date' },
  status: { type: DataTypes.STRING }
}, { 
  tableName: 'fees', 
  timestamps: false 
});

module.exports = Fee;