const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDirs = {
  profiles: 'uploads/profiles',
  posts: 'uploads/posts',
  events: 'uploads/events',
  resumes: 'uploads/resumes',
  documents: 'uploads/documents',
  temp: 'uploads/temp'
};

// Create directories if they don't exist
Object.values(uploadDirs).forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const uploadConfig = {
  // File size limits (in bytes)
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    files: 10 // Maximum number of files per upload
  },

  // Allowed file types
  allowedTypes: {
    images: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    all: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  },

  // Storage configuration
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      let uploadPath = uploadDirs.temp;

      // Determine upload path based on field name or request path
      if (file.fieldname === 'profile') {
        uploadPath = uploadDirs.profiles;
      } else if (file.fieldname === 'post') {
        uploadPath = uploadDirs.posts;
      } else if (file.fieldname === 'event') {
        uploadPath = uploadDirs.events;
      } else if (file.fieldname === 'resume') {
        uploadPath = uploadDirs.resumes;
      } else if (file.fieldname === 'document') {
        uploadPath = uploadDirs.documents;
      }

      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      // Generate unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname);
      const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '-');
      cb(null, `${basename}-${uniqueSuffix}${ext}`);
    }
  }),

  // File filter
  fileFilter: (allowedMimeTypes = null) => {
    return (req, file, cb) => {
      const mimeTypes = allowedMimeTypes || uploadConfig.allowedTypes.all;
      
      if (mimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`Invalid file type. Allowed types: ${mimeTypes.join(', ')}`), false);
      }
    };
  },

  // Create multer upload instances
  createUpload: (options = {}) => {
    const {
      allowedTypes = uploadConfig.allowedTypes.all,
      maxSize = uploadConfig.limits.fileSize,
      maxFiles = uploadConfig.limits.files
    } = options;

    return multer({
      storage: uploadConfig.storage,
      limits: {
        fileSize: maxSize,
        files: maxFiles
      },
      fileFilter: uploadConfig.fileFilter(allowedTypes)
    });
  },

  // Profile image upload
  profileUpload: multer({
    storage: uploadConfig.storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB for profile images
    fileFilter: uploadConfig.fileFilter(uploadConfig.allowedTypes.images)
  }),

  // Post image upload
  postUpload: multer({
    storage: uploadConfig.storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for post images
    fileFilter: uploadConfig.fileFilter(uploadConfig.allowedTypes.images)
  }),

  // Resume upload
  resumeUpload: multer({
    storage: uploadConfig.storage,
    limits: { fileSize: 3 * 1024 * 1024 }, // 3MB for resumes
    fileFilter: uploadConfig.fileFilter(uploadConfig.allowedTypes.documents)
  }),

  // Event image upload
  eventUpload: multer({
    storage: uploadConfig.storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for event images
    fileFilter: uploadConfig.fileFilter(uploadConfig.allowedTypes.images)
  }),

  // Generic document upload
  documentUpload: multer({
    storage: uploadConfig.storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB for documents
    fileFilter: uploadConfig.fileFilter(uploadConfig.allowedTypes.all)
  }),

  // Delete file helper
  deleteFile: (filePath) => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  },

  // Get file URL
  getFileUrl: (req, filePath) => {
    if (!filePath) return null;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return `${baseUrl}/${filePath.replace(/\\/g, '/')}`;
  },

  // Validate file
  validateFile: (file, allowedTypes, maxSize) => {
    const errors = [];

    if (!file) {
      errors.push('No file uploaded');
      return errors;
    }

    // Check file type
    if (allowedTypes && !allowedTypes.includes(file.mimetype)) {
      errors.push(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
    }

    // Check file size
    if (maxSize && file.size > maxSize) {
      errors.push(`File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`);
    }

    return errors;
  },

  // Clean up old files (for scheduled tasks)
  cleanupOldFiles: (directory, daysOld = 30) => {
    try {
      const files = fs.readdirSync(directory);
      const now = Date.now();
      const maxAge = daysOld * 24 * 60 * 60 * 1000;

      files.forEach(file => {
        const filePath = path.join(directory, file);
        const stats = fs.statSync(filePath);
        const fileAge = now - stats.mtime.getTime();

        if (fileAge > maxAge) {
          fs.unlinkSync(filePath);
          console.log(`Deleted old file: ${file}`);
        }
      });

      return true;
    } catch (error) {
      console.error('Error cleaning up files:', error);
      return false;
    }
  },

  // Get file extension
  getFileExtension: (filename) => {
    return path.extname(filename).toLowerCase();
  },

  // Check if file is image
  isImage: (filename) => {
    const ext = uploadConfig.getFileExtension(filename);
    return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
  },

  // Check if file is document
  isDocument: (filename) => {
    const ext = uploadConfig.getFileExtension(filename);
    return ['.pdf', '.doc', '.docx'].includes(ext);
  },

  // Generate thumbnail (requires sharp package - optional)
  generateThumbnail: async (inputPath, outputPath, width = 300, height = 300) => {
    try {
      // This requires 'sharp' package to be installed
      // npm install sharp
      const sharp = require('sharp');
      
      await sharp(inputPath)
        .resize(width, height, {
          fit: 'cover',
          position: 'center'
        })
        .toFile(outputPath);
      
      return true;
    } catch (error) {
      console.error('Error generating thumbnail:', error);
      return false;
    }
  }
};

module.exports = uploadConfig;
