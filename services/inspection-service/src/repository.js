const { query } = require('./db/pool');

const I_COLS = `id, extinguisher_id, extinguisher_serial, scheduled_date, scheduled_time,
  status, result, assigned_inspector_id, notes, created_by, created_at, updated_at`;

function mapInspection(r) {
  if (!r) return r;
  return {
    id: r.id, extinguisherId: r.extinguisher_id, extinguisherSerial: r.extinguisher_serial,
    scheduledDate: r.scheduled_date, scheduledTime: r.scheduled_time, status: r.status,
    result: r.result, assignedInspectorId: r.assigned_inspector_id, notes: r.notes,
    createdBy: r.created_by, createdAt: r.created_at, updatedAt: r.updated_at,
  };
}
function mapMaint(r) {
  if (!r) return r;
  return {
    id: r.id, extinguisherId: r.extinguisher_id, extinguisherSerial: r.extinguisher_serial,
    inspectionId: r.inspection_id, actionTaken: r.action_taken, maintenanceDate: r.maintenance_date,
    issuesIdentified: r.issues_identified, notes: r.notes, recommendations: r.recommendations,
    performedBy: r.performed_by, createdAt: r.created_at,
  };
}

const repository = {
  mapInspection, mapMaint,

  // Mark past-due scheduled inspections as overdue (called before listing/stats).
  async refreshOverdue() {
    await query(`UPDATE inspections SET status = 'overdue'
                 WHERE status = 'scheduled' AND scheduled_date < CURRENT_DATE`);
  },

  async createInspection(d) {
    const { rows } = await query(
      `INSERT INTO inspections (extinguisher_id, extinguisher_serial, scheduled_date, scheduled_time, assigned_inspector_id, notes, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING ${I_COLS}`,
      [d.extinguisherId, d.extinguisherSerial, d.scheduledDate, d.scheduledTime || '09:00', d.assignedInspectorId, d.notes, d.createdBy]
    );
    return mapInspection(rows[0]);
  },

  async findInspection(id) {
    const { rows } = await query(`SELECT ${I_COLS} FROM inspections WHERE id = $1`, [id]);
    return mapInspection(rows[0]);
  },

  async listInspections({ limit, offset, search, sort, order, status, extinguisherId }) {
    const where = [], params = [];
    if (search) { params.push(`%${search}%`); where.push(`extinguisher_serial ILIKE $${params.length}`); }
    if (status) { params.push(status); where.push(`status = $${params.length}`); }
    if (extinguisherId) { params.push(extinguisherId); where.push(`extinguisher_id = $${params.length}`); }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = await query(`SELECT COUNT(*)::int total FROM inspections ${w}`, params);
    params.push(limit, offset);
    const { rows } = await query(
      `SELECT ${I_COLS} FROM inspections ${w} ORDER BY ${sort} ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
    return { rows: rows.map(mapInspection), total: total.rows[0].total };
  },

  async updateInspection(id, fields) {
    const map = { scheduledDate: 'scheduled_date', scheduledTime: 'scheduled_time', status: 'status', result: 'result', assignedInspectorId: 'assigned_inspector_id', notes: 'notes' };
    const keys = Object.keys(fields).filter((k) => map[k] !== undefined);
    if (!keys.length) return this.findInspection(id);
    const set = keys.map((k, i) => `${map[k]} = $${i + 2}`).join(', ');
    const { rows } = await query(`UPDATE inspections SET ${set} WHERE id = $1 RETURNING ${I_COLS}`, [id, ...keys.map((k) => fields[k])]);
    return mapInspection(rows[0]);
  },

  async deleteInspection(id) {
    const { rowCount } = await query('DELETE FROM inspections WHERE id = $1', [id]);
    return rowCount > 0;
  },

  async createMaintenance(d) {
    const { rows } = await query(
      `INSERT INTO maintenance_logs (extinguisher_id, extinguisher_serial, inspection_id, action_taken, maintenance_date, issues_identified, notes, recommendations, performed_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [d.extinguisherId, d.extinguisherSerial, d.inspectionId, d.actionTaken, d.maintenanceDate, d.issuesIdentified, d.notes, d.recommendations, d.performedBy]
    );
    return mapMaint(rows[0]);
  },

  async listMaintenance({ limit, offset, search, sort, order, extinguisherId }) {
    const where = [], params = [];
    if (search) { params.push(`%${search}%`); where.push(`(extinguisher_serial ILIKE $${params.length} OR action_taken ILIKE $${params.length})`); }
    if (extinguisherId) { params.push(extinguisherId); where.push(`extinguisher_id = $${params.length}`); }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = await query(`SELECT COUNT(*)::int total FROM maintenance_logs ${w}`, params);
    params.push(limit, offset);
    const { rows } = await query(
      `SELECT * FROM maintenance_logs ${w} ORDER BY ${sort} ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
    return { rows: rows.map(mapMaint), total: total.rows[0].total };
  },

  async inspectionStats() {
    await this.refreshOverdue();
    const { rows } = await query(`
      SELECT
        COUNT(*)::int total,
        COUNT(*) FILTER (WHERE status='scheduled')::int pending,
        COUNT(*) FILTER (WHERE status='completed')::int completed,
        COUNT(*) FILTER (WHERE status='overdue')::int overdue,
        COUNT(*) FILTER (WHERE status='cancelled')::int cancelled
      FROM inspections`);
    return rows[0];
  },

  async maintenanceStats() {
    const total = await query('SELECT COUNT(*)::int total FROM maintenance_logs');
    const recent = await query('SELECT * FROM maintenance_logs ORDER BY maintenance_date DESC LIMIT 5');
    const freq = await query(`SELECT extinguisher_serial, COUNT(*)::int count FROM maintenance_logs GROUP BY extinguisher_serial ORDER BY count DESC LIMIT 10`);
    return { total: total.rows[0].total, recent: recent.rows.map(mapMaint), frequency: freq.rows };
  },
};

module.exports = { repository };
