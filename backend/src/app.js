const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db'); // Ensure this path matches your DB config file

// Import Routes
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const tenantRoutes = require('./routes/tenantRoutes');

const app = express();

// Middleware - Updated for Step 5.1.1 requirements
app.use(cors({
  origin: ['http://localhost:3000', 'http://frontend:3000'], // Allow both browser and docker origins
  credentials: true
}));
app.use(express.json());

// Route Links
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/tenants', tenantRoutes);

// Health Check - Updated for Step 5.2.2 (Mandatory)
// Must fail if database is not ready for evaluation script
app.get('/api/health', async (req, res) => {
  try {
    // Verify database connection by running a simple query
    await db.query('SELECT 1'); 
    res.status(200).json({ 
      status: "ok", 
      database: "connected" 
    });
  } catch (err) {
    // Returns 503 Service Unavailable if DB is disconnected
    res.status(503).json({ 
      status: "error", 
      database: "disconnected",
      message: err.message
    });
  }
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Something went wrong!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend Server is running on port ${PORT}`);
});