/**
 * Mix Aura - Backend Server
 * Professional Node.js/Express server connecting admin and client interfaces
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const Database = require('./config/database');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Initialize database
const db = new Database();

// Routes
app.use('/api/auth', require('./routes/auth')(db));
app.use('/api/content', require('./routes/content')(db));
app.use('/api/projects', require('./routes/projects')(db));
app.use('/api/team', require('./routes/team')(db));
app.use('/api/settings', require('./routes/settings')(db));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Serve HTML files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
  // In production, add authentication middleware here
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Server startup
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

server.listen(PORT, HOST, () => {
  console.log(`
╔════════════════════════════════════════╗
║      Mix Aura - Backend Server         ║
╚════════════════════════════════════════╝

🚀 Server running at: http://${HOST}:${PORT}
📊 Admin panel: http://${HOST}:${PORT}/admin
🌐 Client site: http://${HOST}:${PORT}
📝 API Documentation available at: /api/docs

Environment: ${process.env.NODE_ENV || 'development'}
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;
