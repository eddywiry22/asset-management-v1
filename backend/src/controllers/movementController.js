const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const movementService = require('../services/movementService');
const { movementCreateSchema } = require('../validators/movementValidator');

const list = asyncHandler(async (req, res) => sendResponse(res, 200, await movementService.listMovements(req.query)));

const create = asyncHandler(async (req, res) => {
  const { error, value } = movementCreateSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }
  const data = await movementService.createMovement(value, req.user.id);
  return sendResponse(res, 201, data, 'Movement created');
});

const approveHead = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await movementService.approveHead(req.params.id, req.user), 'Head approval completed')
);

const approveDestination = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await movementService.approveDestination(req.params.id, req.user), 'Destination approval completed')
);

const reject = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await movementService.rejectMovement(req.params.id, req.user.id, req.body.reason), 'Movement rejected')
);

const finalize = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await movementService.finalizeMovement(req.params.id, req.user.id), 'Movement finalized')
);

const notifications = asyncHandler(async (req, res) =>
  sendResponse(res, 200, await movementService.getNotificationCount(req.user))
);

const myActions = asyncHandler(async (req, res) => sendResponse(res, 200, await movementService.listMyActionMovements(req.user)));

module.exports = { list, create, approveHead, approveDestination, reject, finalize, notifications, myActions };
