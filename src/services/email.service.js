require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});


// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Bank System" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail, name) {
    const subject = "Welcome to Nexus";
    const text = `Hello ${name}, \n\n Thank You for registering at Bank System.
    We're excited to have you on board!\n\nBest regards, \nThe Bank System Team`;
    const mailContent = `
    <h2>Welcome to Nexus Bank!</h2>

    <p>Dear ${name},</p>

    <p>Your registration has been completed successfully.
    We're delighted to have you onboard.</p>

    <p>You can now log in to your account and explore our banking services.</p>

    <p>Thank you for choosing Nexus Bank.</p>

    <p>Best regards,<br>
    <strong>Team Nexus Bank</strong></p>
    `

    await sendEmail(userEmail, subject, text, mailContent);
}

module.exports = {
    sendRegistrationEmail
}
