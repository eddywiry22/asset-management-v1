const bcrypt = require('bcrypt');
const sequelize = require('../config/database');
const { Role, Permission, User, Location, Goods, Stock, MovementHeader, MovementDetail } = require('../models');

const MODULES = ['goods', 'stock', 'movement', 'users', 'roles', 'location', 'dashboard', 'audit'];

function permissionTemplate(overrides = {}) {
  return { can_view: 1, can_create: 0, can_edit: 0, can_delete: 0, can_approve: 0, requires_approval: 0, ...overrides };
}

async function run() {
  await sequelize.authenticate();
  await Promise.all([
    MovementDetail.destroy({ where: {}, force: true }),
    MovementHeader.destroy({ where: {}, force: true }),
    Stock.destroy({ where: {}, force: true }),
    Goods.destroy({ where: {}, force: true }),
    User.destroy({ where: {}, force: true }),
    Location.destroy({ where: {}, force: true }),
    Permission.destroy({ where: {}, force: true }),
    Role.destroy({ where: {}, force: true })
  ]);

  const [adminRole, headRole, operatorRole] = await Promise.all([
    Role.create({ name: 'Warehouse Admin', description: 'Full module access' }),
    Role.create({ name: 'Warehouse Head', description: 'Approver for movement and stock' }),
    Role.create({ name: 'Warehouse Operator', description: 'Creates movement and approves destination movements for own location' })
  ]);

  const allPermissions = [];
  MODULES.forEach((module) => allPermissions.push({ role_id: adminRole.id, module_name: module, ...permissionTemplate({ can_create: 1, can_edit: 1, can_delete: 1, can_approve: 1 }) }));
  MODULES.forEach((module) => allPermissions.push({ role_id: headRole.id, module_name: module, ...permissionTemplate({ can_create: 1, can_edit: 1, can_approve: 1 }) }));
  MODULES.forEach((module) => {
    const base = permissionTemplate();
    if (module === 'movement') Object.assign(base, { can_create: 1, can_approve: 1 });
    if (module === 'stock') Object.assign(base, { can_create: 1 });
    allPermissions.push({ role_id: operatorRole.id, module_name: module, ...base });
  });
  await Permission.bulkCreate(allPermissions);

  const password = await bcrypt.hash('Password123!', 10);
  const admin = await User.create({ name: 'System Admin', phone_number: '+628111111111', email: 'admin@assets.local', password, role_id: adminRole.id, location_id: null, status: 'ACTIVE' });

  const [locA, locB] = await Promise.all([
    Location.create({ name: 'Warehouse A', address: 'Jl. Merdeka 1, Jakarta', created_by: admin.id, status: 'ACTIVE' }),
    Location.create({ name: 'Warehouse B', address: 'Jl. Gatot Subroto 2, Jakarta', created_by: admin.id, status: 'ACTIVE' })
  ]);

  await Promise.all([
    User.create({ name: 'Warehouse Head', phone_number: '+628122222222', email: 'head@assets.local', password, role_id: headRole.id, location_id: locA.id, status: 'ACTIVE' }),
    User.create({ name: 'Operator A', phone_number: '+628133333333', email: 'operator.a@assets.local', password, role_id: operatorRole.id, location_id: locA.id, status: 'ACTIVE' }),
    User.create({ name: 'Operator B', phone_number: '+628144444444', email: 'operator.b@assets.local', password, role_id: operatorRole.id, location_id: locB.id, status: 'ACTIVE' })
  ]);

  const [goods1, goods2] = await Promise.all([
    Goods.create({ product_id: 'PRD-001', name: 'Industrial Gloves', category: 'Safety', vendor: 'SafeCo', description: 'Protective gloves', status: 'ACTIVE', created_by: admin.id, updated_by: admin.id }),
    Goods.create({ product_id: 'PRD-002', name: 'Safety Helmet', category: 'Safety', vendor: 'HardHat Inc', description: 'Construction helmet', status: 'ACTIVE', created_by: admin.id, updated_by: admin.id })
  ]);

  await Stock.bulkCreate([
    { goods_id: goods1.id, location_id: locA.id, quantity: 200, last_updated_at: new Date() },
    { goods_id: goods2.id, location_id: locA.id, quantity: 150, last_updated_at: new Date() },
    { goods_id: goods1.id, location_id: locB.id, quantity: 20, last_updated_at: new Date() },
    { goods_id: goods2.id, location_id: locB.id, quantity: 10, last_updated_at: new Date() }
  ]);

  const operatorA = await User.findOne({ where: { email: 'operator.a@assets.local' } });
  const movement = await MovementHeader.create({ request_number: 'MV-SEED-' + Date.now(), origin_location_id: locA.id, destination_location_id: locB.id, requested_by: operatorA.id, status: 'PENDING_HEAD_APPROVAL' });
  await MovementDetail.bulkCreate([{ movement_id: movement.id, goods_id: goods1.id, quantity: 5 }, { movement_id: movement.id, goods_id: goods2.id, quantity: 3 }]);

  console.log('Seed completed');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


