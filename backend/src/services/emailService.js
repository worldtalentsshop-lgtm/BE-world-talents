const nodemailer = require('nodemailer');
const config = require('../config/config');
const logger = require('../utils/logger');

// This is a placeholder email service
// In production, integrate with services like SendGrid, Mailgun, AWS SES, etc.
class EmailService {
  constructor() {
    // For development, use Ethereal Email or MailDev
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER || 'your-email@example.com',
        pass: process.env.EMAIL_PASS || 'your-password'
      }
    });
  }

  async sendEmail(to, subject, html, text) {
    try {
      const mailOptions = {
        from: `"World Talents" <${process.env.EMAIL_FROM || 'noreply@worldtalents.com'}>`,
        to,
        subject,
        html,
        text
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error('Email send error:', error);
      throw error;
    }
  }

  async sendVerificationEmail(email, token) {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${token}`;
    
    const subject = 'Verify Your World Talents Account';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #84DCC6; padding: 20px; text-align: center;">
          <h1 style="color: #222222; margin: 0;">World Talents</h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h2 style="color: #222222;">Verify Your Email Address</h2>
          <p style="color: #4B4E6D; line-height: 1.6;">
            Thank you for registering with World Talents! To complete your registration, 
            please verify your email address by clicking the button below.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #84DCC6; color: #222222; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;
                      font-weight: bold;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #95A3B3; font-size: 14px;">
            If the button doesn't work, copy and paste this link into your browser:<br>
            <a href="${verificationUrl}" style="color: #84DCC6;">${verificationUrl}</a>
          </p>
          <p style="color: #95A3B3; font-size: 14px; margin-top: 30px;">
            This link will expire in 48 hours. If you didn't create an account with World Talents, 
            you can safely ignore this email.
          </p>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center;">
          <p style="color: #95A3B3; font-size: 12px; margin: 0;">
            © 2024 World Talents. All rights reserved.
          </p>
        </div>
      </div>
    `;
    
    const text = `
      Verify Your World Talents Account
      
      Thank you for registering with World Talents! To complete your registration, 
      please verify your email address by visiting the following link:
      
      ${verificationUrl}
      
      This link will expire in 48 hours. If you didn't create an account with World Talents, 
      you can safely ignore this email.
      
      Best regards,
      The World Talents Team
    `;

    return this.sendEmail(email, subject, html, text);
  }

  async sendPasswordResetEmail(email, token) {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${token}`;
    
    const subject = 'Reset Your World Talents Password';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #84DCC6; padding: 20px; text-align: center;">
          <h1 style="color: #222222; margin: 0;">World Talents</h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h2 style="color: #222222;">Reset Your Password</h2>
          <p style="color: #4B4E6D; line-height: 1.6;">
            We received a request to reset your password. Click the button below to choose a new password.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #84DCC6; color: #222222; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;
                      font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p style="color: #95A3B3; font-size: 14px;">
            If the button doesn't work, copy and paste this link into your browser:<br>
            <a href="${resetUrl}" style="color: #84DCC6;">${resetUrl}</a>
          </p>
          <p style="color: #95A3B3; font-size: 14px; margin-top: 30px;">
            This link will expire in 1 hour. If you didn't request a password reset, 
            you can safely ignore this email.
          </p>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center;">
          <p style="color: #95A3B3; font-size: 12px; margin: 0;">
            © 2024 World Talents. All rights reserved.
          </p>
        </div>
      </div>
    `;
    
    const text = `
      Reset Your World Talents Password
      
      We received a request to reset your password. Visit the following link to choose a new password:
      
      ${resetUrl}
      
      This link will expire in 1 hour. If you didn't request a password reset, 
      you can safely ignore this email.
      
      Best regards,
      The World Talents Team
    `;

    return this.sendEmail(email, subject, html, text);
  }

  async sendWelcomeEmail(email, firstName) {
    const subject = 'Welcome to World Talents!';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #84DCC6; padding: 20px; text-align: center;">
          <h1 style="color: #222222; margin: 0;">World Talents</h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h2 style="color: #222222;">Welcome ${firstName}!</h2>
          <p style="color: #4B4E6D; line-height: 1.6;">
            We're thrilled to have you join the World Talents community. Your account is now active and ready to use.
          </p>
          <h3 style="color: #222222; margin-top: 30px;">Get Started:</h3>
          <ul style="color: #4B4E6D; line-height: 1.8;">
            <li>Complete your profile to stand out</li>
            <li>Connect with other talented professionals</li>
            <li>Discover networking events in your area</li>
            <li>Use Pensation to exchange contacts seamlessly</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" 
               style="background-color: #84DCC6; color: #222222; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;
                      font-weight: bold;">
              Go to Dashboard
            </a>
          </div>
          <p style="color: #95A3B3; font-size: 14px; margin-top: 30px; font-style: italic;">
            "The world is full of talent. Lo único que necesitan es una forma más simple y efectiva de conectar entre ellos." - Elon Musk
          </p>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center;">
          <p style="color: #95A3B3; font-size: 12px; margin: 0;">
            © 2024 World Talents. All rights reserved.
          </p>
        </div>
      </div>
    `;
    
    const text = `
      Welcome to World Talents!
      
      Hi ${firstName},
      
      We're thrilled to have you join the World Talents community. Your account is now active and ready to use.
      
      Get Started:
      - Complete your profile to stand out
      - Connect with other talented professionals  
      - Discover networking events in your area
      - Use Pensation to exchange contacts seamlessly
      
      Visit your dashboard: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard
      
      Best regards,
      The World Talents Team
    `;

    return this.sendEmail(email, subject, html, text);
  }

  async sendContactRequestEmail(email, requesterName) {
    const subject = 'New Contact Request on World Talents';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #84DCC6; padding: 20px; text-align: center;">
          <h1 style="color: #222222; margin: 0;">World Talents</h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h2 style="color: #222222;">New Contact Request</h2>
          <p style="color: #4B4E6D; line-height: 1.6;">
            ${requesterName} wants to connect with you on World Talents.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/contacts" 
               style="background-color: #84DCC6; color: #222222; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;
                      font-weight: bold;">
              View Request
            </a>
          </div>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center;">
          <p style="color: #95A3B3; font-size: 12px; margin: 0;">
            © 2024 World Talents. All rights reserved.
          </p>
        </div>
      </div>
    `;
    
    const text = `
      New Contact Request on World Talents
      
      ${requesterName} wants to connect with you on World Talents.
      
      View request: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/contacts
      
      Best regards,
      The World Talents Team
    `;

    return this.sendEmail(email, subject, html, text);
  }

  async sendEventInvitationEmail(email, eventTitle, eventDate) {
    const subject = `You're invited to ${eventTitle}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #84DCC6; padding: 20px; text-align: center;">
          <h1 style="color: #222222; margin: 0;">World Talents</h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h2 style="color: #222222;">Event Invitation</h2>
          <p style="color: #4B4E6D; line-height: 1.6;">
            You've been invited to attend:
          </p>
          <div style="background-color: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 5px;">
            <h3 style="color: #222222; margin-top: 0;">${eventTitle}</h3>
            <p style="color: #4B4E6D; margin: 5px 0;">
              <strong>Date:</strong> ${new Date(eventDate).toLocaleDateString()}
            </p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/events" 
               style="background-color: #84DCC6; color: #222222; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;
                      font-weight: bold;">
              View Event Details
            </a>
          </div>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center;">
          <p style="color: #95A3B3; font-size: 12px; margin: 0;">
            © 2024 World Talents. All rights reserved.
          </p>
        </div>
      </div>
    `;
    
    const text = `
      Event Invitation
      
      You've been invited to attend:
      
      ${eventTitle}
      Date: ${new Date(eventDate).toLocaleDateString()}
      
      View event details: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/events
      
      Best regards,
      The World Talents Team
    `;

    return this.sendEmail(email, subject, html, text);
  }
}

module.exports = new EmailService();
