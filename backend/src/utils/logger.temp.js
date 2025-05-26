// Temporary logger that uses console.log instead of winston
// This is a fallback for when winston is not available

const logger = {
  info: (message, ...args) => {
    console.log(`[INFO] ${new Date().toISOString()}:`, message, ...args);
  },
  error: (message, ...args) => {
    console.error(`[ERROR] ${new Date().toISOString()}:`, message, ...args);
  },
  warn: (message, ...args) => {
    console.warn(`[WARN] ${new Date().toISOString()}:`, message, ...args);
  },
  debug: (message, ...args) => {
    console.log(`[DEBUG] ${new Date().toISOString()}:`, message, ...args);
  }
};

// Create a stream object with a 'write' function that will be used by morgan
logger.stream = {
  write: (message) => {
    console.log(`[MORGAN] ${message.trim()}`);
  }
};

module.exports = logger;
