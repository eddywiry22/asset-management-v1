const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'movement_details',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      movement_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      goods_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      origin_qty_before: { type: DataTypes.INTEGER, allowNull: true },
      origin_qty_after: { type: DataTypes.INTEGER, allowNull: true },
      destination_qty_before: { type: DataTypes.INTEGER, allowNull: true },
      destination_qty_after: { type: DataTypes.INTEGER, allowNull: true }
    },
    {
      timestamps: false,
      indexes: [{ unique: true, fields: ['movement_id', 'goods_id'] }]
    }
  );
