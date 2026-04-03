const twilio = require("twilio");
const nodemailer = require("nodemailer");
require("dotenv").config();

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Send SMS confirmation
async function sendSMS(phone, name, date, time) {
  await twilioClient.messages.create({
    body: `Hi ${name}! Your appointment at ${process.env.CLINIC_NAME} is confirmed for ${date} at ${time}. Address: ${process.env.CLINIC_ADDRESS}. Call us: ${process.env.CLINIC_PHONE}`,
    from: process.env.TWILIO_FROM_NUMBER,
    to: phone,
  });
}

// Send email confirmation
async function sendEmail(email, name, date, time, reason) {
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,
    subject: `Appointment Confirmed - ${process.env.CLINIC_NAME}`,
    html: `
      <h2>Appointment Confirmed!</h2>
      <p>Hi ${name},</p>
      <p>Your dental appointment has been booked successfully.</p>
      <ul>
        <li><strong>Date:</strong> ${date}</li>
        <li><strong>Time:</strong> ${time}</li>
        <li><strong>Reason:</strong> ${reason}</li>
        <li><strong>Location:</strong> ${process.env.CLINIC_ADDRESS}</li>
        <li><strong>Phone:</strong> ${process.env.CLINIC_PHONE}</li>
      </ul>
      <p>Please arrive 10 minutes early. See you soon!</p>
    `,
  });
}

module.exports = { sendSMS, sendEmail };