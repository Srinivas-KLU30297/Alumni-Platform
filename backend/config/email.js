const nodemailer = require('nodemailer');

const emailConfig = {
  // Email Service Configuration
  service: process.env.EMAIL_SERVICE || 'gmail',
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: process.env.EMAIL_SECURE === 'true' || false, // true for 465, false for other ports
  
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'your-app-specific-password'
  },

  // Default sender info
  from: {
    name: process.env.EMAIL_FROM_NAME || 'KL Alumni Platform',
    address: process.env.EMAIL_FROM_ADDRESS || process.env.EMAIL_USER || 'noreply@klalumni.edu.in'
  },

  // Email Templates
  templates: {
    welcome: {
      subject: 'Welcome to KL Alumni Platform! 🎓',
      getHtml: (userName, verificationLink) => `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 Welcome to KL Alumni Platform!</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>Thank you for joining the KL University Alumni Network! We're excited to have you as part of our community.</p>
              <p>Please verify your email address to get started:</p>
              <center>
                <a href="${verificationLink}" class="button">Verify Email Address</a>
              </center>
              <p>Or copy this link: <br><small>${verificationLink}</small></p>
              <p>Once verified, you'll be able to:</p>
              <ul>
                <li>Connect with fellow alumni</li>
                <li>Explore job opportunities</li>
                <li>Attend exclusive events</li>
                <li>Share your achievements</li>
              </ul>
              <p>If you didn't create this account, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>© 2025 KL Alumni Platform. All rights reserved.</p>
              <p>KL University, Vaddeswaram, Guntur, Andhra Pradesh</p>
            </div>
          </div>
        </body>
        </html>
      `
    },

    forgotPassword: {
      subject: 'Reset Your Password - KL Alumni Platform',
      getHtml: (userName, resetLink) => `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #f5576c; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>We received a request to reset your password for your KL Alumni Platform account.</p>
              <p>Click the button below to reset your password:</p>
              <center>
                <a href="${resetLink}" class="button">Reset Password</a>
              </center>
              <p>Or copy this link: <br><small>${resetLink}</small></p>
              <div class="warning">
                <strong>⚠️ Important:</strong> This link will expire in 1 hour for security reasons.
              </div>
              <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
            </div>
            <div class="footer">
              <p>© 2025 KL Alumni Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    },

    eventRegistration: {
      subject: 'Event Registration Confirmation - KL Alumni Platform',
      getHtml: (userName, eventName, eventDate, eventLocation) => `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .event-details { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📅 Event Registration Confirmed!</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>Your registration for the following event has been confirmed:</p>
              <div class="event-details">
                <h3>${eventName}</h3>
                <p><strong>📅 Date:</strong> ${eventDate}</p>
                <p><strong>📍 Location:</strong> ${eventLocation}</p>
              </div>
              <p>We look forward to seeing you there!</p>
              <p>You will receive a reminder 24 hours before the event.</p>
            </div>
            <div class="footer">
              <p>© 2025 KL Alumni Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    },

    jobAlert: {
      subject: 'New Job Opportunity - KL Alumni Platform',
      getHtml: (userName, jobTitle, company, jobLink) => `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #43e97b; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>💼 New Job Opportunity!</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>A new job opportunity matching your profile has been posted:</p>
              <h3>${jobTitle}</h3>
              <p><strong>Company:</strong> ${company}</p>
              <center>
                <a href="${jobLink}" class="button">View Job Details</a>
              </center>
            </div>
            <div class="footer">
              <p>© 2025 KL Alumni Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    }
  },

  // Create transporter
  createTransporter: () => {
    return nodemailer.createTransport({
      service: emailConfig.service,
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: emailConfig.auth
    });
  },

  // Send email function
  sendEmail: async (to, subject, html) => {
    try {
      const transporter = emailConfig.createTransporter();
      
      const mailOptions = {
        from: `"${emailConfig.from.name}" <${emailConfig.from.address}>`,
        to,
        subject,
        html
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email error:', error);
      return { success: false, error: error.message };
    }
  },

  // Send welcome email
  sendWelcomeEmail: async (userEmail, userName, verificationToken) => {
    const verificationLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;
    const { subject, getHtml } = emailConfig.templates.welcome;
    return await emailConfig.sendEmail(userEmail, subject, getHtml(userName, verificationLink));
  },

  // Send password reset email
  sendPasswordResetEmail: async (userEmail, userName, resetToken) => {
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    const { subject, getHtml } = emailConfig.templates.forgotPassword;
    return await emailConfig.sendEmail(userEmail, subject, getHtml(userName, resetLink));
  },

  // Send event registration email
  sendEventRegistrationEmail: async (userEmail, userName, eventDetails) => {
    const { subject, getHtml } = emailConfig.templates.eventRegistration;
    return await emailConfig.sendEmail(
      userEmail, 
      subject, 
      getHtml(userName, eventDetails.name, eventDetails.date, eventDetails.location)
    );
  },

  // Send job alert email
  sendJobAlertEmail: async (userEmail, userName, jobDetails) => {
    const jobLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/jobs/${jobDetails.id}`;
    const { subject, getHtml } = emailConfig.templates.jobAlert;
    return await emailConfig.sendEmail(
      userEmail, 
      subject, 
      getHtml(userName, jobDetails.title, jobDetails.company, jobLink)
    );
  }
};

module.exports = emailConfig;
