import nodemailer from "nodemailer";

export const sendEmail = async (to, subject, message) => {
  try {
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
      throw new Error("EMAIL_USER or EMAIL_PASS is missing from .env");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: emailUser,
        pass: emailPass.replace(/\s/g, "")
      }
    });

    await transporter.verify();

    const info = await transporter.sendMail({
      from: `"TravelSafe" <${emailUser}>`,
      to,
      subject,
      html: message
    });

    console.log("Email sent successfully:", info.messageId);

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error("Email sending failed:", error.message);

    return {
      success: false,
      error: error.message
    };
  }
};