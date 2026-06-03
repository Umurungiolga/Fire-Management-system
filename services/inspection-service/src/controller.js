const { asyncHandler, notFound, badRequest, getPaging, paginate, request, makeNotifier } = require('@twz/common');
const { repository } = require('./repository');
const { logger } = require('./logger');
const config = require('./config');

const notify = makeNotifier(config.notificationUrl, logger);

// Validate the extinguisher exists by calling the extinguisher-service (forwarding JWT).
async function fetchExtinguisher(id, token) {
  try {
    const res = await request(config.extinguisherUrl, `/extinguishers/${id}`, { token });
    return res.data;
  } catch (err) {
    if (err.statusCode === 404) throw badRequest('Referenced extinguisher does not exist');
    throw err;
  }
}

const controller = {
  scheduleInspection: asyncHandler(async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const ext = await fetchExtinguisher(req.body.extinguisherId, token);
    const insp = await repository.createInspection({
      ...req.body, extinguisherSerial: ext.serialNumber, createdBy: req.user.id,
    });
    logger.info(`Inspection scheduled for ${ext.serialNumber} on ${insp.scheduledDate}`);
    await notify({
      title: 'Inspection Scheduled',
      message: `Inspection for extinguisher ${ext.serialNumber} scheduled on ${insp.scheduledDate} at ${insp.scheduledTime}.`,
      type: 'inspection', relatedEntity: insp.id,
      recipientId: req.body.assignedInspectorId || null,
    }, token);
    res.status(201).json({ success: true, data: insp });
  }),

  listInspections: asyncHandler(async (req, res) => {
    await repository.refreshOverdue();
    const { page, limit, offset } = getPaging(req.query);
    const { rows, total } = await repository.listInspections({
      limit, offset, search: req.query.search, sort: req.query.sort, order: req.query.order,
      status: req.query.status, extinguisherId: req.query.extinguisherId,
    });
    res.json(paginate(rows, total, { page, limit }));
  }),

  getInspection: asyncHandler(async (req, res) => {
    const insp = await repository.findInspection(req.params.id);
    if (!insp) throw notFound('Inspection not found');
    res.json({ success: true, data: insp });
  }),

  updateInspection: asyncHandler(async (req, res) => {
    const insp = await repository.findInspection(req.params.id);
    if (!insp) throw notFound('Inspection not found');
    const updated = await repository.updateInspection(req.params.id, req.body);
    res.json({ success: true, data: updated });
  }),

  deleteInspection: asyncHandler(async (req, res) => {
    const ok = await repository.deleteInspection(req.params.id);
    if (!ok) throw notFound('Inspection not found');
    res.json({ success: true, message: 'Inspection deleted' });
  }),

  logMaintenance: asyncHandler(async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const ext = await fetchExtinguisher(req.body.extinguisherId, token);
    const log = await repository.createMaintenance({
      ...req.body, extinguisherSerial: ext.serialNumber, performedBy: req.user.id,
    });
    // If linked to an inspection, mark it completed.
    if (req.body.inspectionId) {
      await repository.updateInspection(req.body.inspectionId, { status: 'completed' }).catch(() => {});
    }
    logger.info(`Maintenance logged for ${ext.serialNumber}: ${log.actionTaken}`);
    res.status(201).json({ success: true, data: log });
  }),

  listMaintenance: asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaging(req.query);
    const { rows, total } = await repository.listMaintenance({
      limit, offset, search: req.query.search, sort: req.query.sort, order: req.query.order,
      extinguisherId: req.query.extinguisherId,
    });
    res.json(paginate(rows, total, { page, limit }));
  }),

  inspectionStats: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await repository.inspectionStats() });
  }),
  maintenanceStats: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await repository.maintenanceStats() });
  }),
};

module.exports = { controller };
