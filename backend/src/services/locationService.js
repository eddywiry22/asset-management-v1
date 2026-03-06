const { Location } = require('../models');
const AppError = require('../utils/AppError');
const { logAudit } = require('./auditService');
const { ENTITY_STATUS } = require('../constants/statuses');
const { hasActiveMovementForLocation } = require('./ruleService');

async function listLocations() {
  return Location.findAll({ order: [['id', 'DESC']] });
}

async function createLocation(payload, actorId) {
  const created = await Location.create({ ...payload, created_by: actorId });
  await logAudit({
    userId: actorId,
    moduleName: 'location',
    entityId: created.id,
    actionType: 'CREATE',
    newValue: created.toJSON(),
    description: `Created location ${created.name}`
  });
  return created;
}

async function updateLocation(id, payload, actorId) {
  const location = await Location.findByPk(id);
  if (!location) {
    throw new AppError(404, 'Location not found');
  }

  if (payload.status === ENTITY_STATUS.INACTIVE && location.status !== ENTITY_STATUS.INACTIVE) {
    const hasActive = await hasActiveMovementForLocation(id);
    if (hasActive) {
      throw new AppError(400, 'Cannot set location to INACTIVE while active movement request exists');
    }
  }

  const oldValue = location.toJSON();
  await location.update(payload);
  await logAudit({
    userId: actorId,
    moduleName: 'location',
    entityId: id,
    actionType: 'UPDATE',
    oldValue,
    newValue: location.toJSON(),
    description: `Updated location ${location.name}`
  });

  return location;
}

async function deleteLocation(id, actorId) {
  const location = await Location.findByPk(id);
  if (!location) {
    throw new AppError(404, 'Location not found');
  }

  const hasActive = await hasActiveMovementForLocation(id);
  if (hasActive) {
    throw new AppError(400, 'Cannot delete location while active movement request exists');
  }

  const oldValue = location.toJSON();
  await location.destroy();
  await logAudit({
    userId: actorId,
    moduleName: 'location',
    entityId: id,
    actionType: 'DELETE',
    oldValue,
    description: `Deleted location ${location.name}`
  });
}

module.exports = { listLocations, createLocation, updateLocation, deleteLocation };
