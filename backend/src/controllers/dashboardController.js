const asyncHandler = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboardService');
const { sendResponse } = require('../utils/response');

const stockOverview = asyncHandler(async (req, res) => sendResponse(res, 200, await dashboardService.stockOverview(req.query)));
const movementReport = asyncHandler(async (req, res) => sendResponse(res, 200, await dashboardService.movementReport(req.query)));
const movementSummary = asyncHandler(async (req, res) => sendResponse(res, 200, await dashboardService.movementSummary(req.query)));

const exportStockOverview = asyncHandler(async (req, res) => {
  const data = await dashboardService.stockOverview(req.query);
  const csv = await dashboardService.exportData({
    moduleName: 'stock_overview',
    data,
    fields: ['id', 'goods_id', 'location_id', 'quantity', 'last_updated_at'],
    actorId: req.user.id
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="stock-overview.csv"');
  return res.status(200).send(csv);
});

const exportMovementReport = asyncHandler(async (req, res) => {
  const data = await dashboardService.movementReport(req.query);
  const csv = await dashboardService.exportData({
    moduleName: 'movement_report',
    data,
    fields: ['id', 'request_number', 'status', 'origin_location_id', 'destination_location_id', 'created_at'],
    actorId: req.user.id
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="movement-report.csv"');
  return res.status(200).send(csv);
});

const exportMovementSummary = asyncHandler(async (req, res) => {
  const data = await dashboardService.movementSummary(req.query);
  const csv = await dashboardService.exportData({
    moduleName: 'movement_summary',
    data,
    fields: ['status', 'total'],
    actorId: req.user.id
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="movement-summary.csv"');
  return res.status(200).send(csv);
});

const auditLogs = asyncHandler(async (req, res) => sendResponse(res, 200, await dashboardService.listAuditLogs(req.query)));

const exportAuditLogs = asyncHandler(async (req, res) => {
  const csv = await dashboardService.exportAuditCsv(req.query, req.user.id);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="audit-log.csv"');
  return res.status(200).send(csv);
});

module.exports = {
  stockOverview,
  movementReport,
  movementSummary,
  exportStockOverview,
  exportMovementReport,
  exportMovementSummary,
  auditLogs,
  exportAuditLogs
};
