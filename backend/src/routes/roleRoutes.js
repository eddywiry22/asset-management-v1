const express = require('express');
const controller = require('../controllers/roleController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('roles', 'view'), controller.listRoles);
router.post('/', requirePermission('roles', 'create'), controller.createRole);
router.put('/:id', requirePermission('roles', 'edit'), controller.updateRole);

module.exports = router;
