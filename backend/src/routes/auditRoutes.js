const express = require('express');
const controller = require('../controllers/dashboardController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('audit', 'view'), controller.auditLogs);
router.get('/export', requirePermission('audit', 'view'), controller.exportAuditLogs);

module.exports = router;
