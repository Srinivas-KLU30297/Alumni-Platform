const jwt = require('jsonwebtoken');

const authConfig = {
  // JWT Settings
  jwtSecret: process.env.JWT_SECRET || 'kl-alumni-super-secret-jwt-key-2024-change-this-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRE || '24h',
  jwtRefreshExpiresIn: '7d',

  // Password Settings
  bcryptSaltRounds: 10,
  passwordMinLength: 6,
  passwordMaxLength: 100,

  // Session Settings
  sessionSecret: process.env.SESSION_SECRET || 'kl-alumni-session-secret',
  sessionMaxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds

  // Token Generation
  generateToken: (payload) => {
    return jwt.sign(payload, authConfig.jwtSecret, {
      expiresIn: authConfig.jwtExpiresIn
    });
  },

  // Token Verification
  verifyToken: (token) => {
    try {
      return jwt.verify(token, authConfig.jwtSecret);
    } catch (error) {
      return null;
    }
  },

  // Generate Refresh Token
  generateRefreshToken: (payload) => {
    return jwt.sign(payload, authConfig.jwtSecret, {
      expiresIn: authConfig.jwtRefreshExpiresIn
    });
  },

  // Generate Reset Token
  generateResetToken: () => {
    return require('crypto').randomBytes(32).toString('hex');
  },

  // Generate Verification Token
  generateVerificationToken: () => {
    return require('crypto').randomBytes(32).toString('hex');
  },

  // OAuth Settings (for future use)
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
    },
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      callbackURL: process.env.LINKEDIN_CALLBACK_URL || '/api/auth/linkedin/callback'
    }
  },

  // CORS Settings
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200
  },

  // Rate Limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
  },

  // Login Attempt Limits
  loginAttempts: {
    maxAttempts: 5,
    lockoutDuration: 30 * 60 * 1000 // 30 minutes
  }
};

module.exports = authConfig;
