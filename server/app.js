const express = require('express');
const cors = require('cors');

const reciperoutes = require('./routes/reciperoutes');
const authroutes = require('./routes/authroutes');
const otherroutes = require('./routes/otherroutes');
const productroutes = require('./routes/productroutes');
const orderroutes = require('./routes/orderroutes');
const searchroutes = require('./routes/searchroutes');

const Upload = require('./middlewares/uploadmiddlewares');
const { authenticateUser } = require('./middlewares/authmiddleware');

const app = express();

// Configurable CORS for dev and production
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (process.env.NODE_ENV !== 'production') {
      // In dev, allow any origin so local testing is easy
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Standalone image upload endpoint
app.post('/api/upload', authenticateUser, Upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' });
  }
  res.status(200).json({
    url: req.file.path,
    filename: req.file.filename
  });
});

// API Routes
app.use('/recipes', reciperoutes);
app.use('/api/recipes', reciperoutes); // Alias so frontend can use /api/recipes consistently
app.use('/api/auth', authroutes);
app.use('/api/comment', otherroutes);
app.use('/api/products', productroutes);
app.use('/api/orders', orderroutes);
app.use('/api/search', searchroutes);
const path = require('path');

// In production or when dist exists, serve frontend static assets
const clientDistPath = path.join(__dirname, '../recepie/dist');
app.use(express.static(clientDistPath));

app.get('*splat', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/recipes')) {
    return next();
  }
  res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

module.exports = app;

