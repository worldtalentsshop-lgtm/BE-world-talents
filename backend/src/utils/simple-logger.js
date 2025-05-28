// Logger simple temporal
const logger = {
  info: (message, ...args) => console.log('ℹ️ ', message, ...args),
  error: (message, ...args) => console.error('❌', message, ...args),
  warn: (message, ...args) => console.warn('⚠️ ', message, ...args),
  debug: (message, ...args) => console.debug('🔍', message, ...args),
  stream: {
    write: (message) => console.log('📝', message.trim())
  }
};

module.exports = logger;
