// models/Vehicle.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Vehicle = sequelize.define('Vehicle', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  regNo: {
    type: DataTypes.STRING,
    field: 'reg_no', // Maps to SQL column
  },
  type: {
    type: DataTypes.STRING,
  },
  makeModel: {
    type: DataTypes.STRING,
    field: 'make_model',
  },
  capacity: {
    type: DataTypes.INTEGER,
  },
  imei: {
    type: DataTypes.STRING,
  },
  assignedRoute: {
    type: DataTypes.STRING,
    field: 'assigned_route',
  },
  insuranceStatus: {
    type: DataTypes.STRING,
    field: 'insurance_status',
  },
  fitnessStatus: {
    type: DataTypes.STRING,
    field: 'fitness_status',
  },
  permitStatus: {
    type: DataTypes.STRING,
    field: 'permit_status',
  },
  status: {
    type: DataTypes.STRING,
  }
}, {
  tableName: 'vehicles',
  timestamps: false, // Since your SQL table doesn't have createdAt/updatedAt
});

module.exports = Vehicle;