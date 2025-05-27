const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PensationInteraction = sequelize.define('PensationInteraction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pensationId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  interactionType: {
    type: DataTypes.ENUM(
      'profile_share',
      'contact_exchange',
      'event_checkin',
      'document_share',
      'social_connect',
      'profile_view'
    ),
    allowNull: false
  },
  targetUserId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  eventId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'events',
      key: 'id'
    }
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {}
  },
  location: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Latitude and longitude of interaction'
  },
  success: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  errorMessage: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'pensation_interactions',
  timestamps: true,
  underscored: true
});

module.exports = PensationInteraction;
