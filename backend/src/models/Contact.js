const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Contact = sequelize.define('Contact', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  contactId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'blocked'),
    defaultValue: 'pending'
  },
  connectionType: {
    type: DataTypes.ENUM('personal', 'professional', 'both'),
    defaultValue: 'professional'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  metAt: {
    type: DataTypes.STRING,
    allowNull: true
  },
  metDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  pensationConnection: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  lastInteraction: {
    type: DataTypes.DATE,
    allowNull: true
  },
  interactionCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  favorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'contacts',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'contact_id']
    }
  ]
});

module.exports = Contact;
