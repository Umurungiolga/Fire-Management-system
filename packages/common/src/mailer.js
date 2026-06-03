const nodemailer = require('nodemailer');

let transporter = null;

/**
 * Lazily builds a Nodemailer transport from environment variables.
 * Supports Gmail (App Password) or any SMTP provider. Returns null when
 * SMTP is not configured so callers can degrade gracefully.
 *
 *   SMTP_HOST   (default smtp.gmail.com)
 *   SMTP_PORT   (default 465)
 *   SMTP_USER   the sending account (e.g. your Gmail address)
 *   SMTP_PASS   the Gmail App Password (NOT your normal password)
 *   EMAIL_FROM  optional friendly From header (defaults to SMTP_USER)
 */
function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return null;
  const port = Number(process.env.SMTP_PORT) || 465;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

/**
 * Sends an email. Never throws on a missing SMTP config — it just logs and
 * returns { skipped: true } so the calling flow (e.g. password reset) succeeds.
 */
async function sendMail({ to, subject, html, text }, logger) {
  const t = getTransporter();
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;
  if (!t) {
    logger?.warn(`Email NOT sent (SMTP not configured): "${subject}" -> ${to}`);
    return { skipped: true };
  }
  try {
    const info = await t.sendMail({ from, to, subject, html, text });
    logger?.info(`Email sent to ${to}: "${subject}" (${info.messageId})`);
    return { messageId: info.messageId };
  } catch (err) {
    logger?.error(`Email send failed to ${to}: ${err.message}`);
    return { error: err.message };
  }
}

module.exports = { getTransporter, sendMail };
