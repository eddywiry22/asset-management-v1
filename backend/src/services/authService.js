const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { User, Role, Permission } = require('../models');
const AppError = require('../utils/AppError');
const { USER_STATUS } = require('../constants/statuses');

async function login(email, password) {
  const user = await User.findOne({
    where: { email },
    include: [
      {
        model: Role,
        attributes: ['id', 'name'],
        include: [{ model: Permission }]
      }
    ]
  });

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  if (user.status === USER_STATUS.INACTIVE) {
    throw new AppError(403, 'Your account has been inactivated, please contact your administrator');
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = jwt.sign({ sub: user.id, role_id: user.role_id }, jwtSecret, { expiresIn: jwtExpiresIn });
  const permissions = user.role.permissions.map((permission) => permission.toJSON());

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      role: user.role.name,
      location_id: user.location_id,
      status: user.status,
      permissions
    }
  };
}

module.exports = { login };
