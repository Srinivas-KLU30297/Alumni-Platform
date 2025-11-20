const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Request logger middleware
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('user-agent') || 'unknown';

  const logMessage = `[${timestamp}] ${method} ${url} - IP: ${ip} - UserAgent: ${userAgent}\n`;

  // Log to console
  console.log(logMessage.trim());

  // Log to file
  const logFile = path.join(logsDir, 'access.log');
  fs.appendFileSync(logFile, logMessage);

  // Capture response time
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const responseLog = `[${timestamp}] ${method} ${url} - Status: ${statusCode} - Duration: ${duration}ms\n`;
    
    fs.appendFileSync(logFile, responseLog);
  });

  next();
};

// Error logger
const errorLogger = (err, req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const errorMessage = err.message || 'Unknown error';
  const stack = err.stack || '';

  const logMessage = `[${timestamp}] ERROR - ${method} ${url}\nMessage: ${errorMessage}\nStack: ${stack}\n\n`;

  // Log to console
  console.error(logMessage);

  // Log to error file
  const errorFile = path.join(logsDir, 'error.log');
  fs.appendFileSync(errorFile, logMessage);

  next(err);
};

// Clean old logs (call this periodically)
const cleanOldLogs = (daysToKeep = 30) => {
  const files = fs.readdirSync(logsDir);
  const now = Date.now();
  const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

  files.forEach(file => {
    const filePath = path.join(logsDir, file);
    const stats = fs.statSync(filePath);
    const fileAge = now - stats.mtime.getTime();

    if (fileAge > maxAge) {
      fs.unlinkSync(filePath);
      console.log(`Deleted old log file: ${file}`);
    }
  });
};

module.exports = { requestLogger, errorLogger, cleanOldLogs };
