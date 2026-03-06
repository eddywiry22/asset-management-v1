const { Op } = require('sequelize');
const {
  sequelize,
  MovementHeader,
  MovementDetail,
  Location,
  Goods,
  Stock,
  User
} = require('../models');
const AppError = require('../utils/AppError');
const { MOVEMENT_STATUS, ENTITY_STATUS } = require('../constants/statuses');
const { logAudit } = require('./auditService');

function normalizeItems(items) {
  return [...items]
    .map((item) => ({ goods_id: Number(item.goods_id), quantity: Number(item.quantity) }))
    .sort((a, b) => a.goods_id - b.goods_id);
}

function sameItems(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].goods_id !== b[i].goods_id || a[i].quantity !== b[i].quantity) return false;
  }
  return true;
}

function nextRequestNumber() {
  return `MV-${Date.now()}`;
}

async function ensureMovementCreationValid(payload) {
  if (payload.origin_location_id === payload.destination_location_id) {
    throw new AppError(400, 'Destination must be different from origin');
  }

  const seen = new Set();
  payload.items.forEach((item) => {
    if (item.quantity <= 0) {
      throw new AppError(400, 'Quantity must be greater than 0');
    }
    if (seen.has(item.goods_id)) {
      throw new AppError(400, 'Duplicate goods in movement request are not allowed');
    }
    seen.add(item.goods_id);
  });

  const [origin, destination] = await Promise.all([
    Location.findByPk(payload.origin_location_id),
    Location.findByPk(payload.destination_location_id)
  ]);

  if (!origin || !destination) {
    throw new AppError(404, 'Location not found');
  }
  if (origin.status !== ENTITY_STATUS.ACTIVE || destination.status !== ENTITY_STATUS.ACTIVE) {
    throw new AppError(400, 'Origin and destination must be ACTIVE');
  }

  const goodsList = await Goods.findAll({ where: { id: payload.items.map((item) => item.goods_id), deleted_at: null } });
  if (goodsList.length !== payload.items.length) {
    throw new AppError(404, 'Some goods not found');
  }
  if (goodsList.some((item) => item.status !== ENTITY_STATUS.ACTIVE)) {
    throw new AppError(400, 'Goods must be ACTIVE');
  }

  for (const item of payload.items) {
    const stock = await Stock.findOne({ where: { goods_id: item.goods_id, location_id: payload.origin_location_id } });
    if (!stock) throw new AppError(400, `Origin stock not found for goods ${item.goods_id}`);
    if (stock.quantity - item.quantity < 0) {
      throw new AppError(400, `Insufficient origin stock for goods ${item.goods_id}`);
    }
  }
}

async function checkDuplicateMovement(payload) {
  const activeMovements = await MovementHeader.findAll({
    where: {
      origin_location_id: payload.origin_location_id,
      destination_location_id: payload.destination_location_id,
      status: {
        [Op.notIn]: [MOVEMENT_STATUS.COMPLETED, MOVEMENT_STATUS.REJECTED]
      }
    },
    include: [{ model: MovementDetail, as: 'details' }]
  });

  const incoming = normalizeItems(payload.items);
  for (const movement of activeMovements) {
    const current = normalizeItems(movement.details);
    if (sameItems(current, incoming)) {
      throw new AppError(
        409,
        'An identical movement request is still in progress. Please finalize the previous movement first.'
      );
    }
  }
}

async function createMovement(payload, actorId) {
  await ensureMovementCreationValid(payload);
  await checkDuplicateMovement(payload);

  return sequelize.transaction(async (transaction) => {
    const header = await MovementHeader.create(
      {
        request_number: nextRequestNumber(),
        origin_location_id: payload.origin_location_id,
        destination_location_id: payload.destination_location_id,
        requested_by: actorId,
        status: MOVEMENT_STATUS.PENDING_HEAD_APPROVAL
      },
      { transaction }
    );

    const warnings = [];
    for (const item of payload.items) {
      const destinationStock = await Stock.findOne({
        where: { goods_id: item.goods_id, location_id: payload.destination_location_id },
        transaction
      });

      if (!destinationStock) {
        await Stock.create(
          {
            goods_id: item.goods_id,
            location_id: payload.destination_location_id,
            quantity: 0,
            last_updated_at: new Date()
          },
          { transaction }
        );
        warnings.push('Destination location does not currently have this stock. A new stock record will be created upon request submission.');
      }

      await MovementDetail.create(
        {
          movement_id: header.id,
          goods_id: item.goods_id,
          quantity: item.quantity
        },
        { transaction }
      );
    }

    await logAudit(
      {
        userId: actorId,
        moduleName: 'movement',
        entityId: header.id,
        actionType: 'CREATE',
        newValue: header.toJSON(),
        description: `Created movement ${header.request_number}`
      },
      transaction
    );

    return { header, warnings };
  });
}

async function listMovements(filters) {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.location_id) {
    where[Op.or] = [{ origin_location_id: filters.location_id }, { destination_location_id: filters.location_id }];
  }

  return MovementHeader.findAll({
    where,
    include: [
      {
        model: MovementDetail,
        as: 'details',
        include: [{ model: Goods, attributes: ['id', 'product_id', 'name'] }]
      },
      { model: User, as: 'requester', attributes: ['id', 'name', 'phone_number', 'email', 'location_id'] },
      { model: Location, as: 'origin', attributes: ['id', 'name'] },
      { model: Location, as: 'destination', attributes: ['id', 'name'] }
    ],
    order: [['id', 'DESC']]
  });
}

async function approveHead(movementId, actor) {
  const movement = await MovementHeader.findByPk(movementId);
  if (!movement) throw new AppError(404, 'Movement not found');
  if (movement.status !== MOVEMENT_STATUS.PENDING_HEAD_APPROVAL) throw new AppError(400, 'Invalid movement status for head approval');
  if (movement.requested_by === actor.id) throw new AppError(400, 'Cannot approve your own request');

  await movement.update({ status: MOVEMENT_STATUS.PENDING_DESTINATION_APPROVAL, approved_by_head: actor.id });
  await logAudit({
    userId: actor.id,
    moduleName: 'movement',
    entityId: movement.id,
    actionType: 'HEAD_APPROVE',
    newValue: movement.toJSON(),
    description: `Head approved movement ${movement.request_number}`
  });

  return movement;
}

async function approveDestination(movementId, actor) {
  const movement = await MovementHeader.findByPk(movementId);
  if (!movement) throw new AppError(404, 'Movement not found');
  if (movement.status !== MOVEMENT_STATUS.PENDING_DESTINATION_APPROVAL) {
    throw new AppError(400, 'Invalid movement status for destination approval');
  }
  if (movement.requested_by === actor.id) throw new AppError(400, 'Cannot approve your own request');

  // Operator rule
  if (actor.location_id !== movement.destination_location_id) {
    throw new AppError(403, 'You can only approve movement for your own destination location');
  }

  await movement.update({ status: MOVEMENT_STATUS.APPROVED_READY_FOR_FINALIZATION, approved_by_destination: actor.id });
  await logAudit({
    userId: actor.id,
    moduleName: 'movement',
    entityId: movement.id,
    actionType: 'DESTINATION_APPROVE',
    newValue: movement.toJSON(),
    description: `Destination approved movement ${movement.request_number}`
  });

  return movement;
}

async function rejectMovement(movementId, actorId, reason) {
  const movement = await MovementHeader.findByPk(movementId);
  if (!movement) throw new AppError(404, 'Movement not found');

  if ([MOVEMENT_STATUS.COMPLETED, MOVEMENT_STATUS.REJECTED].includes(movement.status)) {
    throw new AppError(400, 'Movement is already finalized');
  }

  await movement.update({ status: MOVEMENT_STATUS.REJECTED, rejection_reason: reason });
  await logAudit({
    userId: actorId,
    moduleName: 'movement',
    entityId: movement.id,
    actionType: 'REJECT',
    newValue: movement.toJSON(),
    description: `Rejected movement ${movement.request_number}`
  });

  return movement;
}

async function finalizeMovement(movementId, actorId) {
  const movement = await MovementHeader.findByPk(movementId, { include: [{ model: MovementDetail, as: 'details' }] });
  if (!movement) throw new AppError(404, 'Movement not found');

  if (movement.status === MOVEMENT_STATUS.COMPLETED) {
    throw new AppError(400, 'Movement has already been finalized');
  }
  if (movement.status !== MOVEMENT_STATUS.APPROVED_READY_FOR_FINALIZATION) {
    throw new AppError(400, 'Movement is not ready for finalization');
  }

  return sequelize.transaction(async (transaction) => {
    for (const detail of movement.details) {
      const originStock = await Stock.findOne({
        where: { goods_id: detail.goods_id, location_id: movement.origin_location_id },
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      const destinationStock = await Stock.findOne({
        where: { goods_id: detail.goods_id, location_id: movement.destination_location_id },
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!originStock || !destinationStock) {
        throw new AppError(400, 'Required stock record not found during finalization');
      }

      const originBefore = originStock.quantity;
      const destinationBefore = destinationStock.quantity;
      const originAfter = originBefore - detail.quantity;
      const destinationAfter = destinationBefore + detail.quantity;

      if (originAfter < 0) {
        throw new AppError(400, `Negative stock prevented for goods ${detail.goods_id}`);
      }

      await originStock.update({ quantity: originAfter, last_updated_at: new Date() }, { transaction });
      await destinationStock.update({ quantity: destinationAfter, last_updated_at: new Date() }, { transaction });
      await detail.update(
        {
          origin_qty_before: originBefore,
          origin_qty_after: originAfter,
          destination_qty_before: destinationBefore,
          destination_qty_after: destinationAfter
        },
        { transaction }
      );

      await logAudit(
        {
          userId: actorId,
          moduleName: 'stock',
          entityId: `${originStock.id}|${destinationStock.id}`,
          actionType: 'MOVEMENT_STOCK_UPDATE',
          oldValue: { origin: originBefore, destination: destinationBefore },
          newValue: { origin: originAfter, destination: destinationAfter, goods_id: detail.goods_id },
          description: `Stock moved by request ${movement.request_number}`
        },
        transaction
      );
    }

    await movement.update(
      { status: MOVEMENT_STATUS.COMPLETED, finalized_by: actorId, updated_at: new Date() },
      { transaction }
    );

    await logAudit(
      {
        userId: actorId,
        moduleName: 'movement',
        entityId: movement.id,
        actionType: 'FINALIZE',
        oldValue: { status: MOVEMENT_STATUS.APPROVED_READY_FOR_FINALIZATION },
        newValue: { status: MOVEMENT_STATUS.COMPLETED },
        description: `Finalized movement ${movement.request_number}`
      },
      transaction
    );

    return movement;
  });
}

async function getNotificationCount(user) {
  const [headCount, destinationCount, requesterRejectedCount] = await Promise.all([
    MovementHeader.count({ where: { status: MOVEMENT_STATUS.PENDING_HEAD_APPROVAL } }),
    MovementHeader.count({
      where: {
        status: MOVEMENT_STATUS.PENDING_DESTINATION_APPROVAL,
        destination_location_id: user.location_id
      }
    }),
    MovementHeader.count({
      where: {
        status: MOVEMENT_STATUS.REJECTED,
        requested_by: user.id
      }
    })
  ]);

  const requiresActionCount = headCount + destinationCount + requesterRejectedCount;

  return {
    requires_action_count: requiresActionCount,
    details: {
      pending_head_approval: headCount,
      pending_destination_approval: destinationCount,
      rejected_for_requester: requesterRejectedCount
    }
  };
}

async function listMyActionMovements(user) {
  return MovementHeader.findAll({
    where: {
      [Op.or]: [
        { status: MOVEMENT_STATUS.PENDING_HEAD_APPROVAL },
        {
          status: MOVEMENT_STATUS.PENDING_DESTINATION_APPROVAL,
          destination_location_id: user.location_id
        },
        { status: MOVEMENT_STATUS.REJECTED, requested_by: user.id }
      ]
    },
    include: [{ model: MovementDetail, as: 'details', include: [{ model: Goods, attributes: ['name', 'product_id'] }] }],
    order: [['id', 'DESC']]
  });
}

module.exports = {
  createMovement,
  listMovements,
  approveHead,
  approveDestination,
  rejectMovement,
  finalizeMovement,
  getNotificationCount,
  listMyActionMovements
};
