const asyncHandler = require('../utils/asyncHandler');
const roleService = require('../services/roleService');
const { sendResponse } = require('../utils/response');

const listRoles = asyncHandler(async (_req, res) => sendResponse(res, 200, await roleService.listRoles()));
const createRole = asyncHandler(async (req, res) => sendResponse(res, 201, await roleService.createRole(req.body, req.user.id), 'Role created'));
const updateRole = asyncHandler(async (req, res) => sendResponse(res, 200, await roleService.updateRole(req.params.id, req.body, req.user.id), 'Role updated'));

module.exports = { listRoles, createRole, updateRole };
