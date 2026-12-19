require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiters');
const errorHandler = require('./middleware/errorHandler');

const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const seoRoutes = require('./routes/seoRoutes');

const app = express();

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
    frameguard: false, // Allows embedded PDF viewing in same-origin/client iframe
  })
);

// CORS (allows configured frontend origins + same-origin production requests)
const configuredOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  process.env.SITE_URL || 'http://localhost:5173',
  'http://127.0.0.1:5173',
  `http://localhost:${process.env.PORT || 5000}`,
  `http://127.0.0.1:${process.env.PORT || 5000}`,
];

app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    const hostOrigin = req.get('host') ? `${req.protocol}://${req.get('host')}` : '';
    if (!origin || origin === hostOrigin || configuredOrigins.includes(origin)) {
      return callback(null, { origin: true, credentials: true });
    }
    return callback(new Error('Origin not allowed by CORS policy'));
  })
);

// Body & Cookie Parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize());

// Rate limit API endpoints
app.use('/api', apiLimiter);

// Serve locally uploaded files (fallback when Cloudinary is not configured)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Meridian Press API', timestamp: new Date().toISOString() });
});

// SEO endpoints (sitemap.xml & robots.txt)
app.use('/', seoRoutes);

// API Routes
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Serve built frontend in production if client/dist exists
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return next();
  }
  const indexHtml = path.join(clientDist, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      res.status(404).json({ success: false, message: 'Endpoint not found.' });
    }
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Meridian Press server running on port ${PORT}`);
    });
  });
}

module.exports = app;
