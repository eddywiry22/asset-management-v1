const { Op } = require('sequelize');
const { MovementHeader } = require('../models');
const { MOVEMENT_STATUS } = require('../constants/statuses');

const ACTIVE_MOVEMENT_CONDITION = {
  [Op.notIn]: [MOVEMENT_STATUS.COMPLETED, MOVEMENT_STATUS.REJECTED]
};

async function hasActiveMovementForGoods(goodsId) {
  const count = await MovementHeader.count({
    include: [{ association: 'details', where: { goods_id: goodsId }, required: true }],
    where: { status: ACTIVE_MOVEMENT_CONDITION }
  });
  return count > 0;
}

async function hasActiveMovementForLocation(locationId) {
  const count = await MovementHeader.count({
    where: {
      status: ACTIVE_MOVEMENT_CONDITION,
      [Op.or]: [{ origin_location_id: locationId }, { destination_location_id: locationId }]
    }
  });
  return count > 0;
}

module.exports = { ACTIVE_MOVEMENT_CONDITION, hasActiveMovementForGoods, hasActiveMovementForLocation };
