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

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
    const formattedAmount = Number(amount).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
    });
    const subject = 'Transaction Successful - Nexus Bank';
    const text = `Hello ${name},\n\nYour transaction was completed successfully.\n\nAmount: ${formattedAmount}\nTransferred to account: ${toAccount}\n\nThank you for banking with Nexus Bank.\n\nBest regards,\nTeam Nexus Bank`;
    const mailContent = `
    <h2>Transaction Successful</h2>

    <p>Dear ${name},</p>

    <p>Your transaction has been completed successfully.</p>

    <p><strong>Amount:</strong> ${formattedAmount}<br>
    <strong>Transferred to account:</strong> ${toAccount}</p>

    <p>Thank you for banking with Nexus Bank.</p>

    <p>Best regards,<br>
    <strong>Team Nexus Bank</strong></p>
    `;

    await sendEmail(userEmail, subject, text, mailContent);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
    const formattedAmount = Number(amount).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
    });
    const subject = 'Transaction Failed - Nexus Bank';
    const text = `Hello ${name},\n\nWe were unable to complete your transaction.\n\nAmount: ${formattedAmount}\nDestination account: ${toAccount}\nStatus: Failed\n\nPlease verify the transaction details and try again. If the problem persists, contact our support team.\n\nBest regards,\nTeam Nexus Bank`;
    const mailContent = `
    <h2>Transaction Failed</h2>

    <p>Dear ${name},</p>

    <p>Unfortunately, we were unable to complete your transaction.</p>

    <p><strong>Amount:</strong> ${formattedAmount}<br>
    <strong>Destination account:</strong> ${toAccount}<br>
    <strong>Status:</strong> Failed</p>

    <p>Please verify the transaction details and try again. If the problem persists, contact our support team.</p>

    <p>Best regards,<br>
    <strong>Team Nexus Bank</strong></p>
    `;

    await sendEmail(userEmail, subject, text, mailContent);
}

module.exports = {
    sendRegistrationEmail,
    sendTransactionEmail,
    sendTransactionFailureEmail,
}
