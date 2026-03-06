const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { User, Role, Permission } = require('../models');
const AppError = require('../utils/AppError');

async function authMiddleware(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Missing authorization token'));
  }

  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, jwtSecret);
    const user = await User.findByPk(payload.sub, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          attributes: ['id', 'name'],
          include: [{ model: Permission }]
        }
      ]
    });

    if (!user) {
      return next(new AppError(401, 'User not found'));
    }

    req.user = user;
    next();
  } catch (_err) {
    next(new AppError(401, 'Invalid or expired token'));
  }
}

module.exports = authMiddleware;

