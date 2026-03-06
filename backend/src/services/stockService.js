const { sequelize, Stock, StockAdjustment, Goods, Location } = require('../models');
const AppError = require('../utils/AppError');
const { ADJUSTMENT_STATUS } = require('../constants/statuses');
const { logAudit } = require('./auditService');

async function listStock(filters) {
  const where = {};
  if (filters.goods_id) where.goods_id = filters.goods_id;
  if (filters.location_id) where.location_id = filters.location_id;

  return Stock.findAll({
    where,
    include: [
      { model: Goods, attributes: ['id', 'product_id', 'name', 'status'] },
      { model: Location, attributes: ['id', 'name', 'status'] }
    ]
  });
}

async function requestAdjustment(payload, actorId) {
  const stock = await Stock.findOne({ where: { goods_id: payload.goods_id, location_id: payload.location_id } });
  if (!stock) {
    throw new AppError(404, 'Stock record not found');
  }

  const created = await StockAdjustment.create({
    goods_id: payload.goods_id,
    location_id: payload.location_id,
    requested_by: actorId,
    quantity_delta: payload.quantity_delta,
    reason: payload.reason,
    status: ADJUSTMENT_STATUS.PENDING
  });

  await logAudit({
    userId: actorId,
    moduleName: 'stock',
    entityId: created.id,
    actionType: 'REQUEST_ADJUSTMENT',
    newValue: created.toJSON(),
    description: `Requested stock adjustment ${created.id}`
  });

  return created;
}

async function approveAdjustment(id, actorId) {
  const adjustment = await StockAdjustment.findByPk(id);
  if (!adjustment) {
    throw new AppError(404, 'Adjustment not found');
  }

  if (adjustment.status !== ADJUSTMENT_STATUS.PENDING) {
    throw new AppError(400, 'Adjustment already processed');
  }

  return sequelize.transaction(async (transaction) => {
    const stock = await Stock.findOne({
      where: { goods_id: adjustment.goods_id, location_id: adjustment.location_id },
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!stock) {
      throw new AppError(404, 'Stock record not found');
    }

    const before = stock.quantity;
    const after = before + adjustment.quantity_delta;
    if (after < 0) {
      throw new AppError(400, 'Quantity cannot go below 0');
    }

    await stock.update({ quantity: after, last_updated_at: new Date() }, { transaction });
    await adjustment.update({ status: ADJUSTMENT_STATUS.APPROVED, approved_by: actorId }, { transaction });

    await logAudit(
      {
        userId: actorId,
        moduleName: 'stock',
        entityId: stock.id,
        actionType: 'ADJUST_APPROVE',
        oldValue: { quantity: before },
        newValue: { quantity: after, adjustment_id: adjustment.id },
        description: `Approved stock adjustment ${adjustment.id}`
      },
      transaction
    );

    return adjustment;
  });
}

async function rejectAdjustment(id, actorId, reason) {
  const adjustment = await StockAdjustment.findByPk(id);
  if (!adjustment) {
    throw new AppError(404, 'Adjustment not found');
  }
  if (adjustment.status !== ADJUSTMENT_STATUS.PENDING) {
    throw new AppError(400, 'Adjustment already processed');
  }

  await adjustment.update({ status: ADJUSTMENT_STATUS.REJECTED, approved_by: actorId, rejection_reason: reason });
  await logAudit({
    userId: actorId,
    moduleName: 'stock',
    entityId: adjustment.id,
    actionType: 'ADJUST_REJECT',
    newValue: adjustment.toJSON(),
    description: `Rejected stock adjustment ${adjustment.id}`
  });

  return adjustment;
}

module.exports = { listStock, requestAdjustment, approveAdjustment, rejectAdjustment };
