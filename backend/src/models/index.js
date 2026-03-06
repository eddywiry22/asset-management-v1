const sequelize = require('../config/database');

const Role = require('./role')(sequelize);
const Permission = require('./permission')(sequelize);
const User = require('./user')(sequelize);
const Location = require('./location')(sequelize);
const Goods = require('./goods')(sequelize);
const Stock = require('./stock')(sequelize);
const MovementHeader = require('./movementHeader')(sequelize);
const MovementDetail = require('./movementDetail')(sequelize);
const AuditLog = require('./auditLog')(sequelize);
const StockAdjustment = require('./stockAdjustment')(sequelize);

Role.hasMany(Permission, { foreignKey: 'role_id' });
Permission.belongsTo(Role, { foreignKey: 'role_id' });

Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

Location.hasMany(User, { foreignKey: 'location_id' });
User.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });

Location.hasMany(Stock, { foreignKey: 'location_id' });
Stock.belongsTo(Location, { foreignKey: 'location_id' });

Goods.hasMany(Stock, { foreignKey: 'goods_id' });
Stock.belongsTo(Goods, { foreignKey: 'goods_id' });

MovementHeader.hasMany(MovementDetail, { foreignKey: 'movement_id', as: 'details' });
MovementDetail.belongsTo(MovementHeader, { foreignKey: 'movement_id' });

MovementDetail.belongsTo(Goods, { foreignKey: 'goods_id' });
MovementHeader.belongsTo(User, { foreignKey: 'requested_by', as: 'requester' });
MovementHeader.belongsTo(User, { foreignKey: 'approved_by_head', as: 'headApprover' });
MovementHeader.belongsTo(User, { foreignKey: 'approved_by_destination', as: 'destinationApprover' });
MovementHeader.belongsTo(User, { foreignKey: 'finalized_by', as: 'finalizer' });
MovementHeader.belongsTo(Location, { foreignKey: 'origin_location_id', as: 'origin' });
MovementHeader.belongsTo(Location, { foreignKey: 'destination_location_id', as: 'destination' });

StockAdjustment.belongsTo(User, { foreignKey: 'requested_by', as: 'requester' });
StockAdjustment.belongsTo(User, { foreignKey: 'approved_by', as: 'approver' });
StockAdjustment.belongsTo(Goods, { foreignKey: 'goods_id' });
StockAdjustment.belongsTo(Location, { foreignKey: 'location_id' });
AuditLog.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  sequelize,
  Role,
  Permission,
  User,
  Location,
  Goods,
  Stock,
  MovementHeader,
  MovementDetail,
  AuditLog,
  StockAdjustment
};

