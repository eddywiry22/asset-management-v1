const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'users',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      phone_number: { type: DataTypes.STRING(30), allowNull: false },
      email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      password: { type: DataTypes.STRING(255), allowNull: false },
      role_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      location_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' }
    },
    { createdAt: 'created_at', updatedAt: false }
  );
