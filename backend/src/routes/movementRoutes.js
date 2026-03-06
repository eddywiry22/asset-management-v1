const express = require('express');
const controller = require('../controllers/movementController');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();
router.get('/', requirePermission('movement', 'view'), controller.list);
router.get('/notifications', requirePermission('movement', 'view'), controller.notifications);
router.get('/my-actions', requirePermission('movement', 'view'), controller.myActions);
router.post('/', requirePermission('movement', 'create'), controller.create);
router.post('/:id/approve-head', requirePermission('movement', 'approve'), controller.approveHead);
router.post('/:id/approve-destination', requirePermission('movement', 'approve'), controller.approveDestination);
router.post('/:id/reject', requirePermission('movement', 'approve'), controller.reject);
router.post('/:id/finalize', requirePermission('movement', 'approve'), controller.finalize);

module.exports = router;
