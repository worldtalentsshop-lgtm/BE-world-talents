// Las variables de entorno ya se cargan en index.js
module.exports = {
  // Server configuration
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database configuration
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'world_talents',
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    
    // Configuración para conexiones externas
    dialectOptions: {
      // SSL para conexiones externas (requerido por muchos proveedores cloud)
      ssl: process.env.DB_SSL !== 'false' ? {
        require: true,
        rejectUnauthorized: false
      } : false,
      
      // Configuración de conexión
      connectTimeout: 60000, // 60 segundos
      acquireTimeout: 60000,
      timeout: 60000,
      
      // Configuración de charset
      charset: 'utf8mb4'
    },
    
    pool: {
      max: parseInt(process.env.DB_POOL_MAX) || 5,
      min: parseInt(process.env.DB_POOL_MIN) || 0,
      acquire: 30000,
      idle: 10000,
      evict: 10000,
      handleDisconnects: true
    },
    
    // Configuración adicional para estabilidad
    retry: {
      match: [
        /ECONNRESET/,
        /ENOTFOUND/,
        /ECONNREFUSED/,
        /ETIMEDOUT/,
        /EHOSTUNREACH/,
        /EAI_AGAIN/
      ],
      max: 3
    }
  },
  
  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-here',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  
  // CORS configuration - ACTUALIZADA para soportar múltiples frontends
  cors: {
    origin: function (origin, callback) {
      // Lista de orígenes permitidos
      const allowedOrigins = [
        // Desarrollo local
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001',
        
        // Variable de entorno principal
        process.env.FRONTEND_URL,
        
        // Variables adicionales para múltiples deploys
        process.env.FRONTEND_URL_PRODUCTION,
        process.env.FRONTEND_URL_STAGING,
        
        // Dominios específicos de Netlify (si tienes múltiples)
        process.env.NETLIFY_URL,
        process.env.NETLIFY_PRODUCTION_URL,
        
        // URLs específicas si las necesitas
        // Agrega aquí tu URL específica de Netlify cuando la tengas
      ].filter(Boolean); // Filtrar valores undefined/null
      
      // Permitir requests sin origin (mobile apps, etc.)
      if (!origin) return callback(null, true);
      
      // Verificar si el origin está en la lista permitida
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        // Log del intento de acceso para debugging
        console.log('🚫 CORS blocked origin:', origin);
        console.log('✅ Allowed origins:', allowedOrigins);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000 // limit each IP to 1000 requests per windowMs (increased for development)
  },
  
  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filename: process.env.LOG_FILE || 'app.log'
  },
  
  // NFC/Pensation configuration
  pensation: {
    nfcTimeout: 5000, // 5 seconds
    maxRetries: 3
  }
};