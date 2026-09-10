import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST || "smtp.hostinger.com";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || `"Moments Era" <${SMTP_USER}>`;

if (!SMTP_USER) {
  throw new Error("SMTP_USER is not configured");
}

if (!SMTP_PASS) {
  throw new Error("SMTP_PASS is not configured");
}

/**
 * Hostinger SMTP transporter
 */
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

/**
 * Verify SMTP connection.
 * Useful for debugging Hostinger configuration.
 */
export async function verifyMailer(): Promise<boolean> {
  try {
    await transporter.verify();

    console.log("✅ Hostinger SMTP connection established");

    return true;
  } catch (error) {
    console.error("❌ Hostinger SMTP connection failed:", error);

    return false;
  }
}

/**
 * Send an email through Hostinger.
 */
export async function sendMail({ to, subject, html, text }: { to: string; subject: string; html: string; text?: string }) {
  if (!to) {
    throw new Error("Recipient email is required");
  }

  if (!subject) {
    throw new Error("Email subject is required");
  }

  if (!html) {
    throw new Error("Email HTML content is required");
  }

  const info = await transporter.sendMail({
    from: EMAIL_FROM,
    to,
    subject,
    html,
    text,
  });

  console.log("📧 Email sent:", {
    messageId: info.messageId,
    to,
    subject,
  });

  return info;
}
