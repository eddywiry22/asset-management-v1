const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'permissions',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      role_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      module_name: { type: DataTypes.STRING(100), allowNull: false },
      can_view: { type: DataTypes.BOOLEAN, defaultValue: false },
      can_create: { type: DataTypes.BOOLEAN, defaultValue: false },
      can_edit: { type: DataTypes.BOOLEAN, defaultValue: false },
      can_delete: { type: DataTypes.BOOLEAN, defaultValue: false },
      can_approve: { type: DataTypes.BOOLEAN, defaultValue: false },
      requires_approval: { type: DataTypes.BOOLEAN, defaultValue: false }
    },
    {
      timestamps: false,
      indexes: [{ unique: true, fields: ['role_id', 'module_name'] }]
    }
  );
