const { Goods } = require('../models');
const AppError = require('../utils/AppError');
const { logAudit } = require('./auditService');
const { ENTITY_STATUS } = require('../constants/statuses');
const { hasActiveMovementForGoods } = require('./ruleService');

async function listGoods() {
  return Goods.findAll({ where: { deleted_at: null }, order: [['id', 'DESC']] });
}

async function createGoods(payload, actorId) {
  const created = await Goods.create({ ...payload, created_by: actorId, updated_by: actorId });
  await logAudit({
    userId: actorId,
    moduleName: 'goods',
    entityId: created.id,
    actionType: 'CREATE',
    newValue: created.toJSON(),
    description: `Created goods ${created.product_id}`
  });
  return created;
}

async function updateGoods(id, payload, actorId) {
  const goods = await Goods.findOne({ where: { id, deleted_at: null } });
  if (!goods) {
    throw new AppError(404, 'Goods not found');
  }

  if (payload.status === ENTITY_STATUS.INACTIVE && goods.status !== ENTITY_STATUS.INACTIVE) {
    const hasActive = await hasActiveMovementForGoods(id);
    if (hasActive) {
      throw new AppError(400, 'Cannot set goods to INACTIVE while active movement request exists');
    }
  }

  const oldValue = goods.toJSON();
  await goods.update({ ...payload, updated_by: actorId });
  await logAudit({
    userId: actorId,
    moduleName: 'goods',
    entityId: id,
    actionType: 'UPDATE',
    oldValue,
    newValue: goods.toJSON(),
    description: `Updated goods ${goods.product_id}`
  });

  return goods;
}

async function deleteGoods(id, actorId) {
  const goods = await Goods.findOne({ where: { id, deleted_at: null } });
  if (!goods) {
    throw new AppError(404, 'Goods not found');
  }

  const hasActive = await hasActiveMovementForGoods(id);
  if (hasActive) {
    throw new AppError(400, 'Cannot deactivate goods while active movement request exists');
  }

  const oldValue = goods.toJSON();
  await goods.update({ deleted_at: new Date(), status: 'INACTIVE', updated_by: actorId });
  await logAudit({
    userId: actorId,
    moduleName: 'goods',
    entityId: id,
    actionType: 'DELETE',
    oldValue,
    newValue: goods.toJSON(),
    description: `Soft deleted goods ${goods.product_id}`
  });
}

module.exports = { listGoods, createGoods, updateGoods, deleteGoods };
