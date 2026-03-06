const express = require('express');
const controller = require('../controllers/dashboardController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();

router.get('/stock-overview', requirePermission('dashboard', 'view'), controller.stockOverview);
router.get('/movement-report', requirePermission('dashboard', 'view'), controller.movementReport);
router.get('/movement-summary', requirePermission('dashboard', 'view'), controller.movementSummary);

router.get('/stock-overview/export', requirePermission('dashboard', 'view'), controller.exportStockOverview);
router.get('/movement-report/export', requirePermission('dashboard', 'view'), controller.exportMovementReport);
router.get('/movement-summary/export', requirePermission('dashboard', 'view'), controller.exportMovementSummary);

module.exports = router;
