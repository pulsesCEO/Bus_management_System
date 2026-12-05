// models/Stop.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Stop = sequelize.define('Stop', {
  id: { 
    type: DataTypes.STRING, 
    primaryKey: true 
  },
  routeId: { 
    type: DataTypes.STRING, 
    field: 'route_id',
    allowNull: false 
  },
  order: { 
    type: DataTypes.INTEGER 
  },
  name: { 
    type: DataTypes.STRING 
  },
  landmark: { 
    type: DataTypes.STRING 
  },
  pickupTime: { 
    type: DataTypes.STRING, 
    field: 'pickup_time' 
  },
  geofenceMeters: { 
    type: DataTypes.INTEGER, 
    field: 'geofence_meters' 
  },
  studentCount: { 
    type: DataTypes.INTEGER, 
    field: 'student_count' 
  },
  isTerminal: { 
    type: DataTypes.BOOLEAN, 
    field: 'is_terminal',
    defaultValue: false
  },
  // The crucial GPS columns!
  lat: { 
    type: DataTypes.FLOAT, 
    allowNull: false 
  },
  lng: { 
    type: DataTypes.FLOAT, 
    allowNull: false 
  }
}, { 
  tableName: 'stops', 
  timestamps: false 
});

module.exports = Stop;