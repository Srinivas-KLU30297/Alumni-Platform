const fs = require('fs').promises;
const path = require('path');

class UploadService {
  async uploadFile(file, destination = 'general') {
    try {
      const uploadDir = path.join(__dirname, '../uploads', destination);
      
      // Ensure directory exists
      await fs.mkdir(uploadDir, { recursive: true });
      
      const filename = `${Date.now()}-${file.originalname}`;
      const filepath = path.join(uploadDir, filename);
      
      await fs.writeFile(filepath, file.buffer);
      
      return {
        success: true,
        filename,
        path: `/uploads/${destination}/${filename}`
      };
    } catch (error) {
      console.error('Upload error:', error);
      return { success: false, error: error.message };
    }
  }

  async deleteFile(filepath) {
    try {
      const fullPath = path.join(__dirname, '..', filepath);
      await fs.unlink(fullPath);
      return { success: true };
    } catch (error) {
      console.error('Delete file error:', error);
      return { success: false, error: error.message };
    }
  }

  getFileUrl(req, filepath) {
    if (!filepath) return null;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return `${baseUrl}${filepath}`;
  }
}

module.exports = new UploadService();
