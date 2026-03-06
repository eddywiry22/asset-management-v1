const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'roles',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(255) }
    },
    { timestamps: false }
  );
