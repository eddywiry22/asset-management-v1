const express = require('express');
const controller = require('../controllers/goodsController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('goods', 'view'), controller.list);
router.post('/', requirePermission('goods', 'create'), controller.create);
router.put('/:id', requirePermission('goods', 'edit'), controller.update);
router.delete('/:id', requirePermission('goods', 'delete'), controller.remove);

module.exports = router;
