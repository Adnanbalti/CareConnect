const express = require('express');
const app = express();

// Basic request logging middleware
app.use((req, res, next) => {
  console.log(`🌐 ${new Date().toISOString()} - ${req.method} ${req.url}`);
  console.log('🌐 Headers:', req.headers);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('🌐 Body:', req.body);
  }
  next();
});

module.exports = app;
