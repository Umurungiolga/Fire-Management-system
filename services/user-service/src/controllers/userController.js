const bcrypt = require('bcryptjs');
const {
  asyncHandler,
  notFound,
  badRequest,
  unauthorized,
  conflict,
  getPaging,
  paginate,
  sendMail,
  makeNotifier,
} = require('@twz/common');
const { userRepository } = require('../repositories/userRepository');
const { tokenRepository } = require('../repositories/tokenRepository');
const { publicUser } = require('./authController');
const { logger } = require('../logger');
const config = require('../config');

const notify = makeNotifier(config.notificationUrl, logger);

const userController = {
  // GET /users/me  (current profile)
  me: asyncHandler(async (req, res) => {
    const user = await userRepository.findById(req.user.id);
    if (!user) throw notFound('User not found');
    res.json({ success: true, data: publicUser(user) });
  }),

  // PUT /users/me  (update own profile)
  updateMe: asyncHandler(async (req, res) => {
    const fields = {};
    if (req.body.firstName) fields.first_name = req.body.firstName;
    if (req.body.lastName) fields.last_name = req.body.lastName;
    if (req.body.email) {
      const existing = await userRepository.findByEmail(req.body.email);
      if (existing && existing.id !== req.user.id) throw conflict('Email already in use');
      fields.email = req.body.email.toLowerCase();
    }
    if (req.body.experience !== undefined) fields.experience = req.body.experience || null;
    const updated = await userRepository.update(req.user.id, fields);
    res.json({ success: true, data: publicUser(updated) });
  }),

  // PUT /users/me/password
  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await userRepository.findByIdWithHash(req.user.id);
    if (!user) throw notFound('User not found');
    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) throw unauthorized('Current password is incorrect');
    if (currentPassword === newPassword) throw badRequest('New password must differ from current password');

    const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
    await userRepository.updatePassword(user.id, passwordHash);
    await tokenRepository.revokeAllForUser(user.id);
    res.json({ success: true, message: 'Password updated. Please log in again.' });
  }),

  // GET /users  (admin) — paginated
  list: asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaging(req.query);
    const { rows, total } = await userRepository.list({
      limit,
      offset,
      search: req.query.search,
      sort: req.query.sort,
      order: req.query.order,
      role: req.query.role,
    });
    res.json(paginate(rows.map(publicUser), total, { page, limit }));
  }),

  // GET /users/:id  (admin)
  getById: asyncHandler(async (req, res) => {
    const user = await userRepository.findById(req.params.id);
    if (!user) throw notFound('User not found');
    res.json({ success: true, data: publicUser(user) });
  }),

  // PUT /users/:id  (admin) — update role / status / details
  adminUpdate: asyncHandler(async (req, res) => {
    const target = await userRepository.findById(req.params.id);
    if (!target) throw notFound('User not found');

    const fields = {};
    if (req.body.firstName) fields.first_name = req.body.firstName;
    if (req.body.lastName) fields.last_name = req.body.lastName;
    if (req.body.email) {
      const existing = await userRepository.findByEmail(req.body.email);
      if (existing && existing.id !== req.params.id) throw conflict('Email already in use');
      fields.email = req.body.email.toLowerCase();
    }
    if (req.body.role) fields.role = req.body.role;
    if (typeof req.body.isActive === 'boolean') fields.is_active = req.body.isActive;
    if (req.body.experience !== undefined) fields.experience = req.body.experience || null;

    const updated = await userRepository.update(req.params.id, fields);
    res.json({ success: true, data: publicUser(updated) });
  }),

  // PUT /users/:id/approve  (admin)
  approveUser: asyncHandler(async (req, res) => {
    const target = await userRepository.approveUser(req.params.id);
    if (!target) throw notFound('User not found');
    logger.info(`User approved: ${target.email} (${target.role})`);

    const token = req.headers.authorization?.split(' ')[1];
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;

    // In-app notification addressed to the approved user.
    await notify({
      recipientId: target.id,
      title: 'Account approved',
      message: 'Your TZW account has been approved. You can now sign in.',
      type: 'user',
      relatedEntity: target.id,
    }, token);

    // Email the user so they know they can log in (works for any role).
    sendMail({
      to: target.email,
      subject: 'TZW LTD - Your account has been approved',
      text: `Hello ${target.first_name},\n\nGood news! Your TZW LTD account has been approved by an administrator. You can now sign in:\n\n${loginUrl}\n\nTZW LTD Fire Safety`,
      html: approvalEmail(target.first_name, target.role, loginUrl),
    }, logger).catch((e) => logger.warn(`Approval email error: ${e.message}`));

    res.json({ success: true, data: publicUser(target), message: 'User approved successfully' });
  }),

  // DELETE /users/:id  (admin)
  remove: asyncHandler(async (req, res) => {
    if (req.params.id === req.user.id) throw badRequest('You cannot delete your own account');
    const ok = await userRepository.remove(req.params.id);
    if (!ok) throw notFound('User not found');
    res.json({ success: true, message: 'User deleted' });
  }),
};

// Branded HTML body for the account-approval email.
function approvalEmail(firstName, role, loginUrl) {
  return `
  <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;background:#f6f7f9;padding:24px">
    <div style="background:#0f172a;border-radius:16px 16px 0 0;padding:24px 28px;color:#fff">
      <span style="font-size:20px;font-weight:800">TZW <span style="color:#f83b3b">LTD</span></span>
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8593ad">Fire Safety Systems</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #eceef2">
      <h2 style="margin:0 0 8px;color:#0f172a">Your account has been approved</h2>
      <p style="color:#505c79;line-height:1.6">Hello ${firstName || 'there'}, an administrator has approved your
      TZW account (role: <b>${role}</b>). You can now sign in and start using the system.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${loginUrl}" style="background:#e51d1d;color:#fff;text-decoration:none;font-weight:700;padding:13px 28px;border-radius:12px;display:inline-block">Sign in</a>
      </p>
      <p style="color:#8593ad;font-size:12px;line-height:1.6">Or paste this link into your browser:<br>
      <a href="${loginUrl}" style="color:#e51d1d;word-break:break-all">${loginUrl}</a></p>
    </div>
    <div style="text-align:center;color:#b0bacb;font-size:11px;padding:16px">© ${new Date().getFullYear()} TZW LTD Fire Extinguisher Management System</div>
  </div>`;
}

module.exports = { userController };
