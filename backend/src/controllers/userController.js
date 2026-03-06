const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const userService = require('../services/userService');

const list = asyncHandler(async (_req, res) => sendResponse(res, 200, await userService.listUsers()));
const create = asyncHandler(async (req, res) => sendResponse(res, 201, await userService.createUser(req.body, req.user.id), 'User created'));
const update = asyncHandler(async (req, res) => sendResponse(res, 200, await userService.updateUser(req.params.id, req.body, req.user.id), 'User updated'));
const remove = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id, req.user.id);
  return sendResponse(res, 200, null, 'User deleted');
});

module.exports = { list, create, update, remove };
