const Joi = require('joi');
const { paginationSchema } = require('@twz/common');

module.exports = {
  scheduleInspection: {
    body: Joi.object({
      extinguisherId: Joi.string().uuid().required(),
      scheduledDate: Joi.date().iso().required(),
      scheduledTime: Joi.string().pattern(/^\d{2}:\d{2}$/).default('09:00'),
      assignedInspectorId: Joi.string().uuid().optional(),
      notes: Joi.string().max(1000).allow('').optional(),
    }),
  },
  updateInspection: {
    params: Joi.object({ id: Joi.string().uuid().required() }),
    body: Joi.object({
      scheduledDate: Joi.date().iso(),
      scheduledTime: Joi.string().pattern(/^\d{2}:\d{2}$/),
      status: Joi.string().valid('scheduled', 'completed', 'overdue', 'cancelled'),
      result: Joi.string().valid('pass', 'fail'),
      assignedInspectorId: Joi.string().uuid(),
      notes: Joi.string().max(1000).allow(''),
    }).min(1),
  },
  listInspections: {
    query: paginationSchema(['created_at', 'scheduled_date', 'status'], 'scheduled_date').keys({
      status: Joi.string().valid('scheduled', 'completed', 'overdue', 'cancelled'),
      extinguisherId: Joi.string().uuid(),
    }),
  },
  logMaintenance: {
    body: Joi.object({
      extinguisherId: Joi.string().uuid().required(),
      inspectionId: Joi.string().uuid().optional(),
      actionTaken: Joi.string().min(2).max(200).required(),
      maintenanceDate: Joi.date().iso().required(),
      issuesIdentified: Joi.string().max(2000).allow('').optional(),
      notes: Joi.string().max(2000).allow('').optional(),
      recommendations: Joi.string().max(2000).allow('').optional(),
    }),
  },
  listMaintenance: {
    query: paginationSchema(['created_at', 'maintenance_date'], 'maintenance_date').keys({
      extinguisherId: Joi.string().uuid(),
    }),
  },
  idParam: { params: Joi.object({ id: Joi.string().uuid().required() }) },
};
