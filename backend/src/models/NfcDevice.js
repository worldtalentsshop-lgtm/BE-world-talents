const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NfcDevice = sequelize.define('NfcDevice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  deviceId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    comment: 'Unique hash ID for the NFC device'
  },
  deviceType: {
    type: DataTypes.ENUM('professional', 'kids', 'kids-plus'),
    defaultValue: 'professional'
  },
  status: {
    type: DataTypes.ENUM('available', 'assigned', 'active', 'disabled'),
    defaultValue: 'available',
    comment: 'available: not assigned, assigned: has user but not activated, active: in use, disabled: blocked'
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'User who owns this device'
  },
  assignedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'When the device was assigned to a user'
  },
  activatedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'When the device was first used/activated'
  },
  lastUsedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Last time the device was scanned'
  },
  profileUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Full URL to user profile'
  },
  batchId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Manufacturing batch identifier'
  },
  templateId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'batch_templates',
      key: 'id'
    },
    comment: 'Template used for this device batch'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Admin notes about this device'
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Admin user who created this device'
  },
  usageCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of times this device has been scanned'
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    comment: 'Additional device metadata'
  }
}, {
  tableName: 'nfc_devices',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['device_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['device_type']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['created_by']
    },
    {
      fields: ['batch_id']
    },
    {
      fields: ['template_id']
    }
  ]
});

module.exports = NfcDevice;