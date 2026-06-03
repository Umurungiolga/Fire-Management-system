const { asyncHandler, notFound, conflict, getPaging, paginate, makeNotifier } = require('@twz/common');
const { repository } = require('./repository');
const { logger } = require('./logger');
const config = require('./config');

const notify = makeNotifier(config.notificationUrl, logger);

const controller = {
  // POST /extinguishers
  create: asyncHandler(async (req, res) => {
    const existing = await repository.findBySerial(req.body.serialNumber);
    if (existing) throw conflict(`Serial number "${req.body.serialNumber}" is already registered`);
    const ext = await repository.create({ ...req.body, createdBy: req.user.id });
    logger.info(`Extinguisher registered: ${ext.serialNumber} @ ${ext.location}`);
    const token = req.headers.authorization?.split(' ')[1];
    await notify({
      title: 'Extinguisher Registered',
      message: `${ext.serialNumber} (${ext.type}, ${ext.size}) was added at ${ext.location}.`,
      type: 'extinguisher', relatedEntity: ext.id,
    }, token);
    res.status(201).json({ success: true, data: ext });
  }),

  // GET /extinguishers  (paginated)
  list: asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaging(req.query);
    const { rows, total } = await repository.list({
      limit, offset,
      search: req.query.search, sort: req.query.sort, order: req.query.order,
      status: req.query.status, type: req.query.type,
    });
    res.json(paginate(rows, total, { page, limit }));
  }),

  // GET /extinguishers/:id
  getById: asyncHandler(async (req, res) => {
    const ext = await repository.findById(req.params.id);
    if (!ext) throw notFound('Extinguisher not found');
    res.json({ success: true, data: ext });
  }),

  // PUT /extinguishers/:id
  update: asyncHandler(async (req, res) => {
    const ext = await repository.findById(req.params.id);
    if (!ext) throw notFound('Extinguisher not found');
    if (req.body.serialNumber && req.body.serialNumber !== ext.serialNumber) {
      const dup = await repository.findBySerial(req.body.serialNumber);
      if (dup) throw conflict('Serial number already in use');
    }
    const updated = await repository.update(req.params.id, req.body);
    logger.info(`Extinguisher updated: ${updated.serialNumber}`);
    res.json({ success: true, data: updated });
  }),

  // DELETE /extinguishers/:id
  remove: asyncHandler(async (req, res) => {
    const ok = await repository.remove(req.params.id);
    if (!ok) throw notFound('Extinguisher not found');
    logger.info(`Extinguisher deleted: ${req.params.id}`);
    res.json({ success: true, message: 'Extinguisher deleted' });
  }),

  // GET /extinguishers/stats  (internal, for reporting)
  stats: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await repository.stats() });
  }),
};

module.exports = { controller };
