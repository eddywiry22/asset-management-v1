const { Op, fn, col, literal } = require('sequelize');
const { Stock, Goods, Location, MovementHeader, MovementDetail, AuditLog, User } = require('../models');
const { buildCsv } = require('../utils/csv');
const { logAudit } = require('./auditService');

async function stockOverview(filters) {
  const where = {};
  if (filters.location_id) where.location_id = Number(filters.location_id);
  if (filters.goods_id) where.goods_id = Number(filters.goods_id);

  return Stock.findAll({
    where,
    include: [
      { model: Goods, attributes: ['id', 'name', 'product_id'] },
      { model: Location, attributes: ['id', 'name'] }
    ],
    order: [['quantity', 'DESC']]
  });
}

async function movementReport(filters) {
  const where = {};
  if (filters.location_id) {
    where[Op.or] = [{ origin_location_id: filters.location_id }, { destination_location_id: filters.location_id }];
  }
  if (filters.start_date && filters.end_date) {
    where.created_at = { [Op.between]: [new Date(filters.start_date), new Date(filters.end_date)] };
  }

  return MovementHeader.findAll({
    where,
    attributes: ['id', 'request_number', 'status', 'created_at', 'origin_location_id', 'destination_location_id']
  });
}

async function movementSummary(filters) {
  const where = {};
  if (filters.status) where.status = filters.status;

  const rows = await MovementHeader.findAll({
    where,
    attributes: ['status', [fn('COUNT', col('id')), 'total']],
    group: ['status']
  });

  return rows.map((row) => row.toJSON());
}

async function exportData({ moduleName, data, fields, actorId }) {
  const plainData = data.map((item) => (item.toJSON ? item.toJSON() : item));
  const csv = buildCsv(plainData, fields);

  await logAudit({
    userId: actorId,
    moduleName: 'dashboard',
    entityId: moduleName,
    actionType: 'CSV_EXPORT',
    newValue: { count: plainData.length },
    description: `Exported ${moduleName} report to CSV`
  });

  return csv;
}

async function listAuditLogs(filters) {
  const where = {};
  if (filters.module_name) where.module_name = filters.module_name;
  if (filters.user_id) where.user_id = filters.user_id;
  if (filters.start_date && filters.end_date) {
    where.created_at = { [Op.between]: [new Date(filters.start_date), new Date(filters.end_date)] };
  }

  const limit = Number(filters.limit || 20);
  const page = Number(filters.page || 1);
  const offset = (page - 1) * limit;

  const { rows, count } = await AuditLog.findAndCountAll({
    where,
    include: [{ model: User, attributes: ['id', 'name', 'email'], required: false }],
    order: [['created_at', 'DESC']],
    limit,
    offset
  });

  return {
    rows,
    pagination: {
      page,
      limit,
      total: count,
      total_pages: Math.ceil(count / limit)
    }
  };
}

async function exportAuditCsv(filters, actorId) {
  const result = await listAuditLogs({ ...filters, limit: 5000, page: 1 });
  const plainData = result.rows.map((row) => row.toJSON());
  const csv = buildCsv(plainData, ['id', 'user_id', 'module_name', 'entity_id', 'action_type', 'description', 'created_at']);

  await logAudit({
    userId: actorId,
    moduleName: 'audit',
    entityId: 'audit-log',
    actionType: 'CSV_EXPORT',
    newValue: { count: plainData.length },
    description: 'Exported audit logs to CSV'
  });

  return csv;
}

module.exports = {
  stockOverview,
  movementReport,
  movementSummary,
  exportData,
  listAuditLogs,
  exportAuditCsv
};
