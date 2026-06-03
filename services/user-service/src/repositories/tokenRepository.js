const crypto = require('crypto');
const { query } = require('../db/pool');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

const tokenRepository = {
  sha256,

  async saveRefresh(userId, token, expiresAt) {
    await query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [userId, sha256(token), expiresAt]
    );
  },

  async findValidRefresh(token) {
    const { rows } = await query(
      `SELECT * FROM refresh_tokens
       WHERE token_hash = $1 AND revoked = FALSE AND expires_at > now()`,
      [sha256(token)]
    );
    return rows[0] || null;
  },

  async revokeRefresh(token) {
    await query('UPDATE refresh_tokens SET revoked = TRUE WHERE token_hash = $1', [sha256(token)]);
  },

  async revokeAllForUser(userId) {
    await query('UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1', [userId]);
  },

  async savePasswordReset(userId, token, expiresAt) {
    await query(
      'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [userId, sha256(token), expiresAt]
    );
  },

  async findValidReset(token) {
    const { rows } = await query(
      `SELECT * FROM password_resets
       WHERE token_hash = $1 AND used = FALSE AND expires_at > now()`,
      [sha256(token)]
    );
    return rows[0] || null;
  },

  async markResetUsed(id) {
    await query('UPDATE password_resets SET used = TRUE WHERE id = $1', [id]);
  },
};

module.exports = { tokenRepository };
