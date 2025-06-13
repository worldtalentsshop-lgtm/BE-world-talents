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
  
  // CORS configuration
  cors: {
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      "https://effervescent-marigold-67a92a.netlify.app/"      
    ],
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
