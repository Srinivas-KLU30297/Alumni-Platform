const authConfig = require('./auth');
const databaseConfig = require('./database');
const emailConfig = require('./email');
const uploadConfig = require('./upload');

module.exports = {
  auth: authConfig,
  database: databaseConfig,
  email: emailConfig,
  upload: uploadConfig,

  // App settings
  app: {
    name: process.env.APP_NAME || 'KL Alumni Platform',
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 5000,
    url: process.env.APP_URL || 'http://localhost:5000',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173'
  },

  // API settings
  api: {
    prefix: '/api',
    version: 'v1',
    timeout: 30000 // 30 seconds
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    file: process.env.LOG_FILE || 'app.log',
    errorFile: process.env.ERROR_LOG_FILE || 'error.log'
  }
};
