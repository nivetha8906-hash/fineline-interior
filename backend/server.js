require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

/* ------------------------------- middleware ------------------------------- */
app.use(
  helmet({
    // Images are served from this origin and embedded by the frontend.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header means a same-origin or server-to-server request.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      // Outside production, allow any origin so preview URLs work.
      if (process.env.NODE_ENV !== 'production') return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Locally stored uploads (development fallback when Cloudinary is not configured)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '7d' }));

/* --------------------------------- routes -------------------------------- */
app.get('/api/health', (_req, res) =>
  res.json({ success: true, message: 'FineLine Interior API is running' })
);

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/projects', require('./routes/project.routes'));
app.use('/api/services', require('./routes/service.routes'));
app.use('/api/testimonials', require('./routes/testimonial.routes'));
app.use('/api/enquiries', require('./routes/enquiry.routes'));
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/settings', require('./routes/settings.routes'));
app.use('/api/uploads', require('./routes/upload.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(notFound);
app.use(errorHandler);

/* --------------------------------- start --------------------------------- */
const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`FineLine Interior API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) start();

module.exports = app;
