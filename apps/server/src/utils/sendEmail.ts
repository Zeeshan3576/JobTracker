import nodemailer from "nodemailer";
import { env } from "../config/env.js";

export const sendResetEmail = async (to: string, resetUrl: string) => {
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.smtpPort,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: "Reset your Job Tracker password",
    html: `
      <p>You requested a password reset.</p>
      <p>Click the link below to set a new password:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>This link expires in 1 hour.</p>
    `
  });
};
