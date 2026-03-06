const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'audit_logs',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      module_name: { type: DataTypes.STRING(100), allowNull: false },
      entity_id: { type: DataTypes.STRING(100), allowNull: false },
      action_type: { type: DataTypes.STRING(100), allowNull: false },
      old_value: { type: DataTypes.JSON, allowNull: true },
      new_value: { type: DataTypes.JSON, allowNull: true },
      description: { type: DataTypes.STRING(500), allowNull: false }
    },
    { createdAt: 'created_at', updatedAt: false, indexes: [{ fields: ['created_at'] }] }
  );
