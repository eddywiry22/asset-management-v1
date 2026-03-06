const { Permission } = require('../models');
const AppError = require('../utils/AppError');

async function getPermissionForRole(roleId, moduleName) {
  const permission = await Permission.findOne({ where: { role_id: roleId, module_name: moduleName } });
  if (!permission) {
    throw new AppError(403, `No permission profile found for module: ${moduleName}`);
  }
  return permission;
}

module.exports = { getPermissionForRole };
