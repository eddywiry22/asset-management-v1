const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const goodsService = require('../services/goodsService');

const list = asyncHandler(async (_req, res) => sendResponse(res, 200, await goodsService.listGoods()));
const create = asyncHandler(async (req, res) => sendResponse(res, 201, await goodsService.createGoods(req.body, req.user.id), 'Goods created'));
const update = asyncHandler(async (req, res) => sendResponse(res, 200, await goodsService.updateGoods(req.params.id, req.body, req.user.id), 'Goods updated'));
const remove = asyncHandler(async (req, res) => {
  await goodsService.deleteGoods(req.params.id, req.user.id);
  return sendResponse(res, 200, null, 'Goods deleted');
});

module.exports = { list, create, update, remove };
