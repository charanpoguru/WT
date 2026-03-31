// Email service for sending password reset emails
const nodemailer = require('nodemailer');

// Configure the email transporter
// For development, we'll use Ethereal (a fake SMTP service)
// For production, configure with your actual email service
let transporter;

async function initializeTransporter() {
  // Check if we have environment variables for email config
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    transporter = nodemailer.createTransport({
      service: 'gmail', // or your email service
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  } else {
    // For development: create a test account with Ethereal
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log('Using Ethereal test email account for development');
    } catch (error) {
      console.error('Failed to create test email account:', error);
      // Fallback: create a dummy transporter that logs instead
      transporter = null;
    }
  }
}

// Initialize transporter on module load
initializeTransporter().catch(console.error);

async function sendPasswordResetEmail(email, resetToken, userName) {
  try {
    if (!transporter) {
      console.log('Email service not initialized, generating reset link for testing');
      const resetLink = `http://localhost:3000/reset-password.html?token=${resetToken}`;
      console.log(`Password reset link for ${email}: ${resetLink}`);
      return {
        success: true,
        isDevelopment: true,
        message: `Reset link generated (development mode): ${resetLink}`,
      };
    }

    const resetLink = `http://localhost:3000/reset-password.html?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@campustc.com',
      to: email,
      subject: 'Password Reset Request - Campus TC Approval System',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 5px 5px 0 0; }
              .content { border: 1px solid #ddd; border-radius: 0 0 5px 5px; padding: 20px; }
              .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
              .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
              .warning { background: #fff3cd; border: 1px solid #ffc107; color: #856404; padding: 10px; border-radius: 5px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Password Reset Request</h1>
              </div>
              <div class="content">
                <p>Hello ${userName},</p>
                <p>We received a request to reset the password for your Campus TC Approval System account.</p>
                <p>Click the button below to reset your password. This link is valid for 1 hour.</p>
                <a href="${resetLink}" class="button">Reset Password</a>
                <p>Or copy and paste this link in your browser:</p>
                <p><code>${resetLink}</code></p>
                <div class="warning">
                  <strong>Security Notice:</strong> If you did not request a password reset, please ignore this email. Your account is still secure.
                </div>
                <p>Best regards,<br>Campus TC Approval System Team</p>
              </div>
              <div class="footer">
                <p>This is an automated email. Please do not reply to this message.</p>
                <p>&copy; 2026 Campus TC Approval System. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
        Password Reset Request
        
        Hello ${userName},
        
        We received a request to reset the password for your Campus TC Approval System account.
        
        Click the link below to reset your password. This link is valid for 1 hour.
        
        ${resetLink}
        
        If you did not request a password reset, please ignore this email. Your account is still secure.
        
        Best regards,
        Campus TC Approval System Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    // Log preview URL for development
    if (process.env.NODE_ENV !== 'production') {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('Preview URL:', previewUrl);
    }

    return {
      success: true,
      message: 'Password reset email sent successfully',
      previewUrl: process.env.NODE_ENV !== 'production' ? nodemailer.getTestMessageUrl(info) : undefined,
    };
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return {
      success: false,
      error: 'Failed to send password reset email',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    };
  }
}

module.exports = {
  sendPasswordResetEmail,
};
