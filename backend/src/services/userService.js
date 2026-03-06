const bcrypt = require('bcrypt');
const { User, Role, Location } = require('../models');
const AppError = require('../utils/AppError');
const { logAudit } = require('./auditService');

async function listUsers() {
  return User.findAll({
    attributes: { exclude: ['password'] },
    include: [
      { model: Role, attributes: ['id', 'name'] },
      { model: Location, as: 'location', attributes: ['id', 'name'] }
    ],
    order: [['id', 'DESC']]
  });
}

async function createUser(payload, actorId) {
  const existing = await User.findOne({ where: { email: payload.email } });
  if (existing) {
    throw new AppError(409, 'Email already exists');
  }

  const password = await bcrypt.hash(payload.password, 10);
  const created = await User.create({ ...payload, password });
  await logAudit({
    userId: actorId,
    moduleName: 'users',
    entityId: created.id,
    actionType: 'CREATE',
    newValue: created.toJSON(),
    description: `Created user ${created.email}`
  });

  return User.findByPk(created.id, { attributes: { exclude: ['password'] } });
}

async function updateUser(id, payload, actorId) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const oldValue = user.toJSON();
  if (payload.password) {
    payload.password = await bcrypt.hash(payload.password, 10);
  }

  await user.update(payload);
  await logAudit({
    userId: actorId,
    moduleName: 'users',
    entityId: user.id,
    actionType: 'UPDATE',
    oldValue,
    newValue: user.toJSON(),
    description: `Updated user ${user.email}`
  });

  return User.findByPk(id, { attributes: { exclude: ['password'] } });
}

async function deleteUser(id, actorId) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const oldValue = user.toJSON();
  await user.destroy();
  await logAudit({
    userId: actorId,
    moduleName: 'users',
    entityId: id,
    actionType: 'DELETE',
    oldValue,
    description: `Deleted user ${user.email}`
  });
}

module.exports = { listUsers, createUser, updateUser, deleteUser };
