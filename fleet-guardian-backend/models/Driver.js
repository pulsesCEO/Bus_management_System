const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Driver = sequelize.define('Driver', {
  id: { type: DataTypes.STRING, primaryKey: true },
  tenantId: { type: DataTypes.STRING, field: 'tenant_id' },
  name: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  licenseNo: { type: DataTypes.STRING, field: 'license_no' },
  licenseExpiry: { type: DataTypes.DATEONLY, field: 'license_expiry' },
  assignedVehicle: { type: DataTypes.STRING, field: 'assigned_vehicle' },
  status: { type: DataTypes.STRING }
}, { 
  tableName: 'drivers', 
  timestamps: false 
});

module.exports = Driver;