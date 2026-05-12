const nodemailer = require("nodemailer");

const sendEmail = async options => {
 
  
  const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: 'ivy80@ethereal.email',
        pass: 'n6AqXcyecysscp59w4'
    }
});;

  const message={
    from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message, // Corrected typo here
  }
  await transporter.sendMail(message);
};

module.exports = sendEmail;
