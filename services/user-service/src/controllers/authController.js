const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  asyncHandler,
  badRequest,
  unauthorized,
  conflict,
  sendMail,
} = require('@twz/common');
const { userRepository } = require('../repositories/userRepository');
const { tokenRepository } = require('../repositories/tokenRepository');
const { logger } = require('../logger');
const config = require('../config');

function publicUser(u) {
  return {
    id: u.id,
    firstName: u.first_name,
    lastName: u.last_name,
    email: u.email,
    role: u.role,
    experience: u.experience || null,
    isActive: u.is_active,
    isApproved: u.is_approved,
    createdAt: u.created_at,
  };
}

function issueTokens(user) {
  const payload = { sub: user.id, email: user.email, role: user.role };
  return { accessToken: signAccessToken(payload), refreshToken: signRefreshToken(payload) };
}

const REFRESH_DAYS = 7;

const authController = {
  // POST /auth/register
  register: asyncHandler(async (req, res) => {
    const { firstName, lastName, email, password, experience } = req.body;
    let { role } = req.body;

    const isAdmin = req.user && req.user.role === 'admin';

    // Only an authenticated admin may create privileged accounts.
    if (role && role !== 'user') {
      if (!isAdmin) throw badRequest('Only administrators can assign roles other than "user"');
    }
    role = role || 'user';

    const existing = await userRepository.findByEmail(email);
    if (existing) throw conflict('An account with this email already exists');

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    // Admin-created accounts are approved immediately; self-registered require approval.
    const isApproved = isAdmin;
    const user = await userRepository.create({ firstName, lastName, email, passwordHash, role, experience, isApproved });
    logger.info(`New user registered: ${user.email} (${user.role}) approved=${isApproved}`);

    res.status(201).json({ success: true, data: { user: publicUser(user) } });
  }),

  // POST /auth/login
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await userRepository.findByEmail(email);
    // Constant-ish response to avoid user enumeration.
    if (!user) {
      await bcrypt.compare(password, '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinv');
      throw unauthorized('Invalid email or password');
    }
    if (!user.is_active) throw unauthorized('Account is deactivated. Contact an administrator.');
    if (!user.is_approved) throw unauthorized('Your account is pending admin approval. Please contact an administrator.');

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw unauthorized('Invalid email or password');

    const tokens = issueTokens(user);
    await tokenRepository.saveRefresh(user.id, tokens.refreshToken, daysFromNow(REFRESH_DAYS));
    await userRepository.setLastLogin(user.id);
    logger.info(`User logged in: ${user.email}`);

    res.json({ success: true, data: { user: publicUser(user), ...tokens } });
  }),

  // POST /auth/refresh
  refresh: asyncHandler(async (req, res) => {
    const token = req.body.refreshToken || req.cookies?.refreshToken;
    if (!token) throw unauthorized('Refresh token required');

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      throw unauthorized('Invalid or expired refresh token');
    }
    const stored = await tokenRepository.findValidRefresh(token);
    if (!stored) throw unauthorized('Refresh token has been revoked or expired');

    // Rotate: revoke the used token, issue a fresh pair.
    await tokenRepository.revokeRefresh(token);
    const user = await userRepository.findById(decoded.sub);
    if (!user) throw unauthorized('User no longer exists');

    const tokens = issueTokens({ id: user.id, email: user.email, role: user.role });
    await tokenRepository.saveRefresh(user.id, tokens.refreshToken, daysFromNow(REFRESH_DAYS));
    res.json({ success: true, data: tokens });
  }),

  // POST /auth/logout
  logout: asyncHandler(async (req, res) => {
    const token = req.body.refreshToken || req.cookies?.refreshToken;
    if (token) await tokenRepository.revokeRefresh(token);
    res.json({ success: true, message: 'Logged out successfully' });
  }),

  // POST /auth/forgot-password
  forgotPassword: asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await userRepository.findByEmail(email);
    const responseBody = {
      success: true,
      message: 'If an account exists for that email, a reset link has been sent.',
    };
    if (!user) return res.json(responseBody); // do not reveal existence

    const resetToken = crypto.randomBytes(32).toString('hex');
    await tokenRepository.savePasswordReset(user.id, resetToken, minutesFromNow(30));
    logger.info(`Password reset requested for ${user.email}`);

    // Email the reset link to the account's address (works for every role).
    // Fire-and-forget: a mail failure must not break the flow or reveal whether
    // the account exists.
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;
    sendMail({
      to: user.email,
      subject: 'TZW LTD - Reset your password',
      text: `Hello ${user.first_name},\n\nWe received a request to reset your password. Open the link below within 30 minutes to choose a new one:\n\n${resetLink}\n\nIf you did not request this, you can safely ignore this email.\n\nTZW LTD Fire Safety`,
      html: passwordResetEmail(user.first_name, resetLink),
    }, logger).catch((e) => logger.warn(`Reset email error: ${e.message}`));

    // The reset link is delivered by email only — never returned in the response.
    res.json(responseBody);
  }),

  // POST /auth/reset-password
  resetPassword: asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    const record = await tokenRepository.findValidReset(token);
    if (!record) throw badRequest('Invalid or expired reset token');

    const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
    await userRepository.updatePassword(record.user_id, passwordHash);
    await tokenRepository.markResetUsed(record.id);
    await tokenRepository.revokeAllForUser(record.user_id); // force re-login everywhere
    logger.info(`Password reset completed for user ${record.user_id}`);

    res.json({ success: true, message: 'Password has been reset. Please log in.' });
  }),
};

function daysFromNow(d) {
  return new Date(Date.now() + d * 24 * 60 * 60 * 1000);
}
function minutesFromNow(m) {
  return new Date(Date.now() + m * 60 * 1000);
}

// Branded HTML body for the password-reset email.
function passwordResetEmail(firstName, resetLink) {
  return `
  <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;background:#f6f7f9;padding:24px">
    <div style="background:#0f172a;border-radius:16px 16px 0 0;padding:24px 28px;color:#fff">
      <span style="font-size:20px;font-weight:800">TZW <span style="color:#f83b3b">LTD</span></span>
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8593ad">Fire Safety Systems</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #eceef2">
      <h2 style="margin:0 0 8px;color:#0f172a">Reset your password</h2>
      <p style="color:#505c79;line-height:1.6">Hello ${firstName || 'there'}, we received a request to reset your password.
      Click the button below to choose a new one. This link expires in <b>30 minutes</b>.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${resetLink}" style="background:#e51d1d;color:#fff;text-decoration:none;font-weight:700;padding:13px 28px;border-radius:12px;display:inline-block">Reset password</a>
      </p>
      <p style="color:#8593ad;font-size:12px;line-height:1.6">If the button does not work, copy this link into your browser:<br>
      <a href="${resetLink}" style="color:#e51d1d;word-break:break-all">${resetLink}</a></p>
      <p style="color:#8593ad;font-size:12px">If you did not request this, you can safely ignore this email.</p>
    </div>
    <div style="text-align:center;color:#b0bacb;font-size:11px;padding:16px">© ${new Date().getFullYear()} TZW LTD Fire Extinguisher Management System</div>
  </div>`;
}

module.exports = { authController, publicUser };
