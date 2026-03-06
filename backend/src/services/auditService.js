const { AuditLog } = require('../models');

async function logAudit({ userId, moduleName, entityId, actionType, oldValue = null, newValue = null, description }, transaction) {
  await AuditLog.create(
    {
      user_id: userId,
      module_name: moduleName,
      entity_id: String(entityId),
      action_type: actionType,
      old_value: oldValue,
      new_value: newValue,
      description
    },
    transaction ? { transaction } : {}
  );
}

module.exports = { logAudit };
