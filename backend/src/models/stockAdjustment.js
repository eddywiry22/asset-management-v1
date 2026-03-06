const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'stock_adjustments',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      goods_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      location_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      requested_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      approved_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      quantity_delta: { type: DataTypes.INTEGER, allowNull: false },
      reason: { type: DataTypes.STRING(255), allowNull: false },
      status: { type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'), defaultValue: 'PENDING' },
      rejection_reason: { type: DataTypes.STRING(255), allowNull: true }
    },
    { createdAt: 'created_at', updatedAt: 'updated_at' }
  );
