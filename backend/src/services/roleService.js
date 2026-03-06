const { Role, Permission } = require('../models');
const AppError = require('../utils/AppError');
const { logAudit } = require('./auditService');

async function listRoles() {
  return Role.findAll({ include: [{ model: Permission }], order: [['id', 'ASC']] });
}

async function createRole(payload, actorId) {
  const role = await Role.create({ name: payload.name, description: payload.description });
  if (payload.permissions?.length) {
    const entries = payload.permissions.map((permission) => ({ ...permission, role_id: role.id }));
    await Permission.bulkCreate(entries);
  }

  await logAudit({
    userId: actorId,
    moduleName: 'roles',
    entityId: role.id,
    actionType: 'CREATE',
    newValue: payload,
    description: `Created role ${role.name}`
  });

  return Role.findByPk(role.id, { include: [{ model: Permission }] });
}

async function updateRole(id, payload, actorId) {
  const role = await Role.findByPk(id, { include: [{ model: Permission }] });
  if (!role) throw new AppError(404, 'Role not found');

  const oldValue = role.toJSON();
  await role.update({ name: payload.name ?? role.name, description: payload.description ?? role.description });

  if (payload.permissions) {
    await Permission.destroy({ where: { role_id: role.id } });
    const entries = payload.permissions.map((permission) => ({ ...permission, role_id: role.id }));
    await Permission.bulkCreate(entries);
  }

  const refreshed = await Role.findByPk(role.id, { include: [{ model: Permission }] });
  await logAudit({
    userId: actorId,
    moduleName: 'roles',
    entityId: role.id,
    actionType: 'UPDATE',
    oldValue,
    newValue: refreshed.toJSON(),
    description: `Updated role ${refreshed.name}`
  });

  return refreshed;
}

module.exports = { listRoles, createRole, updateRole };
