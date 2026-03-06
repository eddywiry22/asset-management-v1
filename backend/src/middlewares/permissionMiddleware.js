const AppError = require('../utils/AppError');
const { getPermissionForRole } = require('../services/permissionService');

function requirePermission(moduleName, action) {
  return async (req, _res, next) => {
    const permission = await getPermissionForRole(req.user.role_id, moduleName);

    if (!permission[`can_${action}`]) {
      return next(new AppError(403, `You are not allowed to ${action} ${moduleName}`));
    }

    if (permission.requires_approval && !permission.can_approve && ['create', 'edit', 'delete'].includes(action)) {
      return next(new AppError(403, `Action requires approval for module: ${moduleName}`));
    }

    req.permission = permission;
    next();
  };
}

module.exports = { requirePermission };
