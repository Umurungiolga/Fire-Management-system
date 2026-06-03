const express = require('express');
const { validate, authenticate, authorize } = require('@twz/common');
const v = require('./validators');
const { controller } = require('./controller');

const router = express.Router();
router.use(authenticate); // all extinguisher routes require authentication

// Read: any authenticated role
router.get('/stats', controller.stats);
router.get('/', validate(v.list), controller.list);
router.get('/:id', validate(v.idParam), controller.getById);

// Write: admin & inspector manage inventory
router.post('/', authorize('admin', 'inspector'), validate(v.create), controller.create);
router.put('/:id', authorize('admin', 'inspector'), validate(v.update), controller.update);
router.delete('/:id', authorize('admin'), validate(v.idParam), controller.remove);

module.exports = { router };
