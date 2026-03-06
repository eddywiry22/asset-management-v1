const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'goods',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      product_id: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      category: { type: DataTypes.STRING(120), allowNull: false },
      vendor: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.TEXT },
      status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
      created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      updated_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      deleted_at: { type: DataTypes.DATE, allowNull: true }
    },
    { createdAt: 'created_at', updatedAt: 'updated_at' }
  );
