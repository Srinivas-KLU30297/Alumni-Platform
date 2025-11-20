const QRCode = require('qrcode');

class QRCodeService {
  async generateQRCode(data) {
    try {
      // Generate QR code as data URL
      const qrCodeDataUrl = await QRCode.toDataURL(data);
      return { success: true, qrCode: qrCodeDataUrl };
    } catch (error) {
      console.error('QR Code generation error:', error);
      return { success: false, error: error.message };
    }
  }

  async generateQRCodeBuffer(data) {
    try {
      const buffer = await QRCode.toBuffer(data);
      return { success: true, buffer };
    } catch (error) {
      console.error('QR Code buffer generation error:', error);
      return { success: false, error: error.message };
    }
  }

  // Generate QR code for event tickets
  async generateEventTicket(eventId, userId) {
    const ticketData = {
      eventId,
      userId,
      timestamp: Date.now(),
      type: 'event_ticket'
    };
    
    return await this.generateQRCode(JSON.stringify(ticketData));
  }

  // Generate QR code for profile sharing
  async generateProfileQR(userId) {
    const profileUrl = `${process.env.FRONTEND_URL}/profile/${userId}`;
    return await this.generateQRCode(profileUrl);
  }
}

module.exports = new QRCodeService();
