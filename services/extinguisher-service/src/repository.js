const { query } = require('./db/pool');

const COLS = `id, serial_number, location, type, size, installation_date, expiry_date,
              status, created_by, created_at, updated_at`;

function mapRow(r) {
  if (!r) return r;
  return {
    id: r.id,
    serialNumber: r.serial_number,
    location: r.location,
    type: r.type,
    size: r.size,
    installationDate: r.installation_date,
    expiryDate: r.expiry_date,
    status: r.status,
    createdBy: r.created_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

const repository = {
  mapRow,

  async create(data) {
    const { rows } = await query(
      `INSERT INTO extinguishers
        (serial_number, location, type, size, installation_date, expiry_date, status, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING ${COLS}`,
      [data.serialNumber, data.location, data.type, data.size, data.installationDate,
       data.expiryDate, data.status || 'active', data.createdBy]
    );
    return mapRow(rows[0]);
  },

  async findById(id) {
    const { rows } = await query(`SELECT ${COLS} FROM extinguishers WHERE id = $1`, [id]);
    return mapRow(rows[0]);
  },

  async findBySerial(serial) {
    const { rows } = await query(`SELECT ${COLS} FROM extinguishers WHERE serial_number = $1`, [serial]);
    return mapRow(rows[0]);
  },

  async list({ limit, offset, search, sort, order, status, type }) {
    const where = [];
    const params = [];
    if (search) {
      params.push(`%${search}%`);
      where.push(`(serial_number ILIKE $${params.length} OR location ILIKE $${params.length})`);
    }
    if (status) { params.push(status); where.push(`status = $${params.length}`); }
    if (type) { params.push(type); where.push(`type = $${params.length}`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const totalRes = await query(`SELECT COUNT(*)::int total FROM extinguishers ${whereSql}`, params);
    params.push(limit, offset);
    const { rows } = await query(
      `SELECT ${COLS} FROM extinguishers ${whereSql}
       ORDER BY ${sort} ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return { rows: rows.map(mapRow), total: totalRes.rows[0].total };
  },

  async update(id, fields) {
    const map = {
      serialNumber: 'serial_number', location: 'location', type: 'type', size: 'size',
      installationDate: 'installation_date', expiryDate: 'expiry_date', status: 'status',
    };
    const keys = Object.keys(fields).filter((k) => map[k] !== undefined);
    if (!keys.length) return this.findById(id);
    const set = keys.map((k, i) => `${map[k]} = $${i + 2}`).join(', ');
    const { rows } = await query(
      `UPDATE extinguishers SET ${set} WHERE id = $1 RETURNING ${COLS}`,
      [id, ...keys.map((k) => fields[k])]
    );
    return mapRow(rows[0]);
  },

  async remove(id) {
    const { rowCount } = await query('DELETE FROM extinguishers WHERE id = $1', [id]);
    return rowCount > 0;
  },

  // Used by the reporting service for aggregate stats.
  async stats() {
    const { rows } = await query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'active')::int AS active,
        COUNT(*) FILTER (WHERE status = 'maintenance')::int AS maintenance,
        COUNT(*) FILTER (WHERE status = 'expired' OR expiry_date < CURRENT_DATE)::int AS expired,
        COUNT(*) FILTER (WHERE expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days')::int AS expiring_soon
      FROM extinguishers`);
    const byType = await query(`SELECT type, COUNT(*)::int AS count FROM extinguishers GROUP BY type`);
    return { ...rows[0], byType: byType.rows };
  },
};

module.exports = { repository };
