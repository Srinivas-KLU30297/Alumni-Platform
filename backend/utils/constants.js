// Application constants

module.exports = {
  // User roles
  ROLES: {
    ADMIN: 'admin',
    ALUMNI: 'alumni',
    STUDENT: 'student',
    FACULTY: 'faculty'
  },

  // Job types
  JOB_TYPES: {
    FULL_TIME: 'Full-time',
    PART_TIME: 'Part-time',
    CONTRACT: 'Contract',
    INTERNSHIP: 'Internship'
  },

  // Event types
  EVENT_TYPES: {
    NETWORKING: 'Networking',
    WORKSHOP: 'Workshop',
    REUNION: 'Reunion',
    SEMINAR: 'Seminar',
    SOCIAL: 'Social',
    PROFESSIONAL: 'Professional'
  },

  // Status types
  STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    PENDING: 'pending',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },

  // Payment status
  PAYMENT_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed'
  },

  // File size limits
  FILE_LIMITS: {
    PROFILE_IMAGE: 2 * 1024 * 1024, // 2MB
    POST_IMAGE: 5 * 1024 * 1024, // 5MB
    RESUME: 3 * 1024 * 1024, // 3MB
    DOCUMENT: 10 * 1024 * 1024 // 10MB
  },

  // Allowed file types
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],

  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,

  // Cache TTL (seconds)
  CACHE_TTL: {
    SHORT: 300, // 5 minutes
    MEDIUM: 1800, // 30 minutes
    LONG: 3600 // 1 hour
  }
};
