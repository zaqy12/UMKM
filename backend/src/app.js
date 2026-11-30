const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const env = require('./config/env');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'development' ? 'dev' : 'combined'));
}

// Gambar produk yang diunggah disajikan statis: http://host:5000/uploads/<file>
app.use(
  '/uploads',
  express.static(env.upload.dir, {
    maxAge: '7d',
    setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'),
  }),
);

app.get('/', (req, res) =>
  res.json({
    success: true,
    message: 'SweetCake REST API',
    data: {
      name: 'SweetCake API',
      version: '1.0.0',
      docs: '/api/docs',
      health: '/api/health',
    },
  }),
);

app.use('/api', routes);

// Dokumentasi endpoint ringkas dalam bentuk JSON (mudah dibaca dari browser).
app.get('/api/docs', (req, res) => res.json(require('./docs/endpoints.json')));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
