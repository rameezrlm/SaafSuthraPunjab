const nodemailer = require("nodemailer");
const { Resend } = require("resend");
const path = require("path");
const dns = require("dns");

// Globally force Node.js to prefer IPv4 resolution (fixes ENETUNREACH IPv6 errors in cloud containers)
if (dns && typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

// Load .env explicitly using absolute path relative to this file
require('dotenv').config({ path: path.join(__dirname, '../.env') });

let resendInstance = null;
if (process.env.RESEND_API_KEY) {
  resendInstance = new Resend(process.env.RESEND_API_KEY);
}

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn("[Nodemailer WARNING] EMAIL_USER or EMAIL_PASS environment variables are missing!");
    }
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // Use STARTTLS (highly compatible in cloud environments like Railway)
      family: 4, // Force IPv4 to prevent IPv6 ENETUNREACH errors in cloud containers
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      connectionTimeout: 10000, // 10 seconds timeout
      socketTimeout: 10000,
      greetingTimeout: 10000,
    });
  }
  return transporter;
};

const sendEmail = async (to, subject, otp) => {
  // If the otp argument is a full pre-formatted sentence, use it directly.
  // Otherwise, wrap it in the standard ReLife verification template.
  const mailText = typeof otp === 'string' && otp.includes(' ')
    ? otp
    : `Hello,\n\nYour ReLife verification code is: ${otp}\n\nThis code is valid for 3 minutes.\n\nBest regards,\nTeam ReLife`;

  if (false && resendInstance) {
    try {
      const response = await resendInstance.emails.send({
        from: "ReLife <onboarding@resend.dev>",
        to: to,
        subject: subject || `Your Relife OTP Code: ${otp}`,
        text: mailText,
      });
      
      if (response && response.error) {
        throw new Error(response.error.message || JSON.stringify(response.error));
      }
      
      console.log(`[Resend Email] Sent to ${to} — MessageId: ${response?.data?.id || "unknown"}`);
      return;
    } catch (resendErr) {
      console.error("Resend API failed, falling back to SMTP Nodemailer:", resendErr.message || resendErr);
    }
  }

  // Fallback to Nodemailer SMTP
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: subject || `Your Relife OTP Code: ${otp}`,
    text: mailText,
  };

  try {
    console.log(`[SMTP Email] Attempting to send email to ${to} via smtp.gmail.com:587...`);
    const info = await getTransporter().sendMail(mailOptions);
    console.log(`[SMTP Email] Sent to ${to} — MessageId: ${info.messageId}`);
  } catch (smtpErr) {
    console.error(`[SMTP Email Error] Failed to send email to ${to}:`, smtpErr.message || smtpErr);
    throw smtpErr; // Rethrow so the caller knows the attempt failed
  }
};

module.exports = sendEmail;