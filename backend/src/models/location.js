const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'locations',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      address: { type: DataTypes.STRING(255), allowNull: false },
      status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
      created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false }
    },
    { createdAt: 'created_at', updatedAt: 'updated_at' }
  );
