// models/Route.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
// Import the Stop model
const Stop = require('./Stop');

const Route = sequelize.define('Route', {
  id: { type: DataTypes.STRING, primaryKey: true },
  tenantId: { type: DataTypes.STRING, field: 'tenant_id' },
  name: { type: DataTypes.STRING },
  startLocation: { type: DataTypes.STRING, field: 'start_location' },
  endLocation: { type: DataTypes.STRING, field: 'end_location' },
  distanceKm: { type: DataTypes.DECIMAL(5,2), field: 'distance_km' },
  status: { type: DataTypes.STRING }
}, { 
  tableName: 'routes', 
  timestamps: false 
});

// --- ADD THIS RELATIONSHIP ---
// This tells Sequelize: A Route has many Stops. 
// If a route is deleted, delete its stops too.
Route.hasMany(Stop, { foreignKey: 'routeId', as: 'stops', onDelete: 'CASCADE' });
Stop.belongsTo(Route, { foreignKey: 'routeId' });

module.exports = Route;