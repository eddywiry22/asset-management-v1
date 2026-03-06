const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'movement_headers',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      request_number: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      origin_location_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      destination_location_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      requested_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      approved_by_head: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      approved_by_destination: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      finalized_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      rejection_reason: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM(
          'PENDING_HEAD_APPROVAL',
          'PENDING_DESTINATION_APPROVAL',
          'APPROVED_READY_FOR_FINALIZATION',
          'COMPLETED',
          'REJECTED'
        ),
        allowNull: false,
        defaultValue: 'PENDING_HEAD_APPROVAL'
      }
    },
    {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ fields: ['status'] }]
    }
  );
