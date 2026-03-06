const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const locationService = require('../services/locationService');

const list = asyncHandler(async (_req, res) => sendResponse(res, 200, await locationService.listLocations()));
const create = asyncHandler(async (req, res) => sendResponse(res, 201, await locationService.createLocation(req.body, req.user.id), 'Location created'));
const update = asyncHandler(async (req, res) => sendResponse(res, 200, await locationService.updateLocation(req.params.id, req.body, req.user.id), 'Location updated'));
const remove = asyncHandler(async (req, res) => {
  await locationService.deleteLocation(req.params.id, req.user.id);
  return sendResponse(res, 200, null, 'Location deleted');
});

module.exports = { list, create, update, remove };
