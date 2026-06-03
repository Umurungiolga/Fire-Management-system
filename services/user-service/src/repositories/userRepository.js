const { query } = require('../db/pool');

const PUBLIC_COLS = 'id, first_name, last_name, email, role, experience, is_active, is_approved, last_login_at, created_at, updated_at';

const userRepository = {
  async create({ firstName, lastName, email, passwordHash, role, experience, isApproved = false }) {
    const { rows } = await query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, experience, is_approved)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${PUBLIC_COLS}`,
      [firstName, lastName, email.toLowerCase(), passwordHash, role, experience || null, isApproved]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const { rows } = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await query(`SELECT ${PUBLIC_COLS} FROM users WHERE id = $1`, [id]);
    return rows[0] || null;
  },

  async findByIdWithHash(id) {
    const { rows } = await query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async list({ limit, offset, search, sort, order, role }) {
    const where = [];
    const params = [];
    if (search) {
      params.push(`%${search}%`);
      where.push(`(first_name ILIKE $${params.length} OR last_name ILIKE $${params.length} OR email ILIKE $${params.length})`);
    }
    if (role) {
      params.push(role);
      where.push(`role = $${params.length}`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const totalRes = await query(`SELECT COUNT(*)::int AS total FROM users ${whereSql}`, params);
    params.push(limit, offset);
    const { rows } = await query(
      `SELECT ${PUBLIC_COLS} FROM users ${whereSql}
       ORDER BY ${sort} ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return { rows, total: totalRes.rows[0].total };
  },

  async update(id, fields) {
    const keys = Object.keys(fields);
    if (!keys.length) return this.findById(id);
    const set = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const { rows } = await query(
      `UPDATE users SET ${set} WHERE id = $1 RETURNING ${PUBLIC_COLS}`,
      [id, ...keys.map((k) => fields[k])]
    );
    return rows[0] || null;
  },

  async updatePassword(id, passwordHash) {
    await query('UPDATE users SET password_hash = $2 WHERE id = $1', [id, passwordHash]);
  },

  async setLastLogin(id) {
    await query('UPDATE users SET last_login_at = now() WHERE id = $1', [id]);
  },

  async approveUser(id) {
    const { rows } = await query(
      `UPDATE users SET is_approved = TRUE WHERE id = $1 RETURNING ${PUBLIC_COLS}`,
      [id]
    );
    return rows[0] || null;
  },

  async remove(id) {
    const { rowCount } = await query('DELETE FROM users WHERE id = $1', [id]);
    return rowCount > 0;
  },
};

module.exports = { userRepository };
