const express = require('express');
const controller = require('../controllers/locationController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('location', 'view'), controller.list);
router.post('/', requirePermission('location', 'create'), controller.create);
router.put('/:id', requirePermission('location', 'edit'), controller.update);
router.delete('/:id', requirePermission('location', 'delete'), controller.remove);

module.exports = router;
