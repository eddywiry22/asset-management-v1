const express = require('express');
const controller = require('../controllers/userController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('users', 'view'), controller.list);
router.post('/', requirePermission('users', 'create'), controller.create);
router.put('/:id', requirePermission('users', 'edit'), controller.update);
router.delete('/:id', requirePermission('users', 'delete'), controller.remove);

module.exports = router;
