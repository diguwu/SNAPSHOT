const cors = require('cors');
const express = require('express');
const { getDatabaseStatus } = require('./config/db');
const { createAuthRouter } = require('./routes/authRoutes');
const { createPhotoRouter } = require('./routes/photoRoutes');

function createApp({ PhotoModel, UserModel, clientOrigin = '*' } = {}) {
  const app = express();

  app.use(
    cors({
      origin: clientOrigin === '*' ? true : clientOrigin.split(','),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'snapshot-gallery-api',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter(UserModel));
  app.use('/api/photos', createPhotoRouter(PhotoModel, UserModel));

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  app.use((err, _req, res, _next) => {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate record identifier' });
    }
    const status = err.statusCode || 500;
    return res.status(status).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

module.exports = { createApp };
