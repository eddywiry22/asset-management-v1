const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'stocks',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      goods_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      location_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      last_updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
    },
    {
      timestamps: false,
      indexes: [{ unique: true, fields: ['goods_id', 'location_id'] }]
    }
  );
