const express = require('express');
const controller = require('../controllers/stockController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('stock', 'view'), controller.list);
router.post('/adjustments', requirePermission('stock', 'create'), controller.requestAdjustment);
router.post('/adjustments/:id/approve', requirePermission('stock', 'approve'), controller.approveAdjustment);
router.post('/adjustments/:id/reject', requirePermission('stock', 'approve'), controller.rejectAdjustment);

module.exports = router;
