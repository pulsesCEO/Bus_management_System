const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Trip = sequelize.define('Trip', {
  id: { type: DataTypes.STRING, primaryKey: true },
  tenantId: { type: DataTypes.STRING, field: 'tenant_id' },
  routeName: { type: DataTypes.STRING, field: 'route_name' },
  vehicleRegNo: { type: DataTypes.STRING, field: 'vehicle_reg_no' },
  driverName: { type: DataTypes.STRING, field: 'driver_name' },
  shift: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING },
  scheduledTime: { type: DataTypes.STRING, field: 'scheduled_time' },
  nextStop: { type: DataTypes.STRING, field: 'next_stop' },
  boardedStudents: { type: DataTypes.INTEGER, field: 'boarded_students' },
  totalStudents: { type: DataTypes.INTEGER, field: 'total_students' }
}, { 
  tableName: 'trips', 
  timestamps: false 
});

module.exports = Trip;