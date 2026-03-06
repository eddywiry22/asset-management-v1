const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const { login } = require('../services/authService');
const { loginSchema } = require('../validators/authValidator');

const loginController = asyncHandler(async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }

  const result = await login(value.email, value.password);
  return sendResponse(res, 200, result, 'Login successful');
});

module.exports = { loginController };
