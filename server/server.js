require('dotenv').config();
const fs = require('fs');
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
const PORT = process.env.PORT || 5000;

// Required behind Render reverse proxy so rate limiters, req.protocol, and Secure cookies work accurately
app.set('trust proxy', 1);

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
    frameguard: false, // Allows embedded PDF viewing in same-origin/client iframe
  })
);

// Normalize & assemble allowed CORS origins (Production Render + Local Dev + Optional Comma List)
const normalizeOrigin = (val) => String(val || '').trim().replace(/\/+$/, '');
const extraCorsOrigins = String(process.env.CORS_ORIGINS || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set(
  [
    'https://research-platform-hn36.onrender.com',
    'https://meridian-research-api.onrender.com',
    process.env.CLIENT_URL,
    process.env.SITE_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    ...extraCorsOrigins,
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);

const corsOptionsDelegate = (req, callback) => {
  const rawOrigin = req.header('Origin');
  const origin = normalizeOrigin(rawOrigin);
  const hostOrigin = req.get('host') ? normalizeOrigin(`${req.protocol}://${req.get('host')}`) : '';

  if (!origin || origin === hostOrigin || allowedOrigins.has(origin)) {
    return callback(null, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Tawk-Signature'],
    });
  }
  return callback(new Error(`Origin not allowed by CORS policy: ${origin}`));
};

app.use(cors(corsOptionsDelegate));
app.options('*', cors(corsOptionsDelegate));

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

// Serve built frontend if colocated client/dist exists (monolith mode); otherwise respond cleanly on root
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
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
} else {
  app.get('/', (req, res) => {
    res.json({
      success: true,
      service: 'Meridian Press & Research Institute API',
      health: '/api/health',
    });
  });
}

app.use(errorHandler);

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Meridian Press server running on port ${PORT}`);
    });
  });
}

module.exports = app;
