const express = require('express');
const { validate, authenticate, authorize } = require('@twz/common');
const v = require('./validators');
const { controller } = require('./controller');

const router = express.Router();
router.use(authenticate);

// ---- Inspections ----
router.get('/inspections/stats', controller.inspectionStats);
router.get('/inspections', validate(v.listInspections), controller.listInspections);
router.get('/inspections/:id', validate(v.idParam), controller.getInspection);
router.post('/inspections', validate(v.scheduleInspection), controller.scheduleInspection); // any authenticated user can schedule
router.put('/inspections/:id', authorize('admin', 'inspector'), validate(v.updateInspection), controller.updateInspection);
router.delete('/inspections/:id', authorize('admin'), validate(v.idParam), controller.deleteInspection);

// ---- Maintenance ----
router.get('/maintenance/stats', controller.maintenanceStats);
router.get('/maintenance', validate(v.listMaintenance), controller.listMaintenance);
router.post('/maintenance', authorize('admin', 'inspector'), validate(v.logMaintenance), controller.logMaintenance);

module.exports = { router };
