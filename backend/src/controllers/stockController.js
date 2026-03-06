const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const stockService = require('../services/stockService');

const list = asyncHandler(async (req, res) => sendResponse(res, 200, await stockService.listStock(req.query)));
const requestAdjustment = asyncHandler(async (req, res) =>
  sendResponse(res, 201, await stockService.requestAdjustment(req.body, req.user.id), 'Stock adjustment requested')
);
const approveAdjustment = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await stockService.approveAdjustment(req.params.id, req.user.id), 'Stock adjustment approved')
);
const rejectAdjustment = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await stockService.rejectAdjustment(req.params.id, req.user.id, req.body.reason), 'Stock adjustment rejected')
);

module.exports = { list, requestAdjustment, approveAdjustment, rejectAdjustment };
