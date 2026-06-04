const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const socketService = require('./services/socket');
const startHeartbeatMonitor = require('./services/heartbeat');

// Initialize express app
const app = express();

// Database Connection
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static test pages if needed
app.use(express.static(path.join(__dirname, 'public')));

// Simple Health Check Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'Welcome to Relife Smart Dustbin Real-Time Database System API Server.',
    timestamp: new Date(),
  });
});

// Routes
app.use('/api/device', require('./routes/device'));
app.use('/api/admin', require('./routes/admin'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Error Middleware]', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
socketService.init(server);

// Start Heartbeat Background Inactivity Monitor
startHeartbeatMonitor();

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`Relife Smart Dustbin Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Press Ctrl+C to stop.`);
  console.log(`==================================================`);
});

module.exports = { app, server };
