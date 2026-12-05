// server.js
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");
const sequelize = require('./config/db');
const tripRoutes = require('./routes/tripRoutes'); 
const attendanceRoutes = require('./routes/attendanceRoutes'); 
const feeRoutes = require('./routes/feeRoutes');
const reportRoutes = require('./routes/reportRoutes'); 



// IMPORT YOUR MODELS (So Sequelize knows they exist)
require('./models/Route');
require('./models/Stop');

const vehicleRoutes = require('./routes/vehicleRoutes');
const driverRoutes = require('./routes/driverRoutes');
const routeRoutes = require('./routes/routeRoutes');

const app = express();

// Create HTTP server & Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001", // Your React Frontend URL
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// --- ENDPOINT FOR GPS HARDWARE ---
app.post('/api/telemetry', (req, res) => {
  const { busId, lat, lng, speed, status } = req.body;
  io.emit('bus-location-update', { busId, lat, lng, speed, status });
  res.status(200).json({ success: true });
});

// Use existing routes
app.use('/api/vehicles', vehicleRoutes); 
app.use('/api/drivers', driverRoutes); 
app.use('/api/routes', routeRoutes); 
app.use('/api/trips', tripRoutes); 
app.use('/api/attendance', attendanceRoutes); 
app.use('/api/fees', feeRoutes); // <-- ADD
app.use('/api/reports', reportRoutes); // <-- ADD

// --- SOCKET CONNECTION ---
io.on("connection", (socket) => {
  console.log("🟢 Frontend connected to Live Tracking:", socket.id);
  socket.on("disconnect", () => {
    console.log("🔴 Frontend disconnected");
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

// CHANGE: Use sync() instead of authenticate() to create tables!
sequelize.sync() 
  .then(() => {
    console.log('✅ Database Synced & Connected!');
    server.listen(PORT, () => {
      console.log(`🚀 Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.error('❌ DB Sync Error:', err));