// ⚡ CARGA DE VARIABLES DE ENTORNO - DEBE SER LO PRIMERO
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Solo cargar .env.local si existe y no estamos en Docker
const envLocalPath = path.join(__dirname, '../.env.local');
const isInDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';

if (!isInDocker && fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const express = require('express');
const cors = require('cors');
// const helmet = require('helmet'); // Temporalmente deshabilitado para debugging
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/config');
const logger = require('./utils/simple-logger'); // Usando logger simple temporal
const errorHandler = require('./middleware/errorHandler');
const database = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');
const eventRoutes = require('./routes/eventRoutes');
const contactRoutes = require('./routes/contactRoutes');
const pensationRoutes = require('./routes/pensationRoutes');
const nfcRoutes = require('./routes/nfcRoutes');
const nfcTestRoutes = require('./routes/nfcTestRoutes');
const nfcAdminRoutes = require('./routes/nfcAdminRoutes');
const batchTemplateRoutes = require('./routes/batchTemplateRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Initialize Express app
const app = express();

// Static files middleware (antes que cualquier otro middleware)
app.use('/api/uploads', express.static(path.join(__dirname, '../uploads'), {
  setHeaders: (res, path) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  }
}));

// CORS middleware
app.use(cors(config.cors));

// Rate limiting
const limiter = rateLimit(config.rateLimit);

// Comentando las rutas originales de upload
// app.use('/api/uploads', uploadRoutes);

// Security middleware para el resto de rutas (temporalmente deshabilitado para debugging)
// app.use('/api/', helmet({
//   crossOriginResourcePolicy: false, // Deshabilitar completamente
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       imgSrc: ["'self'", "data:", "http://localhost:3000", "http://localhost:3001", "*"],
//       styleSrc: ["'self'", "'unsafe-inline'"],
//       scriptSrc: ["'self'"]
//     }
//   }
// }), limiter);

app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Compression middleware
app.use(compression());

// Logging
app.use(morgan('combined', { stream: logger.stream }));

// Special middleware for uploads (bypass helmet restrictions)
// (Ya está definido arriba)

// Routes with helmet protection
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/pensation', pensationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin/nfc', nfcAdminRoutes);
app.use('/api/admin/templates', batchTemplateRoutes);

// Simple preview service for site metadata (no external dependencies)
const simplePreviewRoutes = require('./routes/simplePreviewRoutes');
app.use('/api', simplePreviewRoutes);

// Preview service for site metadata - TEMPORARILY DISABLED
// const previewRoutes = require('./routes/previewRoutes');
// app.use('/api', previewRoutes);

// Public NFC routes (without /api prefix for clean URLs)
app.use('/nfc', nfcRoutes);
app.use('/nfc-test', nfcTestRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Welcome route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to World Talents API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      profiles: '/api/profiles',
      events: '/api/events',
      contacts: '/api/contacts',
      pensation: '/api/pensation'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Database connection and server initialization
const startServer = async () => {
  try {
    // Test database connection
    await database.authenticate();
    logger.info('Database connection established successfully');
    
    // Sync database models - modo seguro
    if (config.nodeEnv === 'development') {
      // En desarrollo, crear tablas sin alterarlas si ya existen
      await database.sync({ force: false });
      logger.info('Database models synchronized safely (development mode)');
    } else {
      // En producción, no cambiar estructura existente
      await database.sync({ force: false });
      logger.info('Database models synchronized (production mode)');
    }
    
    // 🆕 EJECUTAR MIGRACIÓN AUTOMÁTICA DE EXTERNAL_ID
    try {
      const { ensureExternalIds } = require('./utils/auto-migration');
      await ensureExternalIds();
      logger.info('External ID auto-migration completed');
    } catch (migrationError) {
      logger.warn('External ID migration skipped:', migrationError.message);
    }
    
    // Start the server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    });
    
    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        logger.info('HTTP server closed');
        database.close();
      });
    });
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app;
