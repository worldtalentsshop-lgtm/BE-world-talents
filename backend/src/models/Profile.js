const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Profile = sequelize.define('Profile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: true
  },
  company: {
    type: DataTypes.STRING,
    allowNull: true
  },
  industry: {
    type: DataTypes.STRING,
    allowNull: true
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  website: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isUrl: true
    }
  },
  linkedin: {
    type: DataTypes.STRING,
    allowNull: true
  },
  twitter: {
    type: DataTypes.STRING,
    allowNull: true
  },
  instagram: {
    type: DataTypes.STRING,
    allowNull: true
  },
  skills: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  interests: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  portfolio: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  pensationId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  pensationType: {
    type: DataTypes.ENUM('professional', 'Estudiante', 'Otro'),
    allowNull: true
  },
  networkingGoals: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  availability: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {
      networking: true,
      mentoring: false,
      collaboration: true,
      hiring: false
    }
  },
  profilePicture: {
    type: DataTypes.TEXT('long'), // Cambiar a TEXT largo para base64
    allowNull: true
  }
}, {
  tableName: 'profiles',
  timestamps: true,
  underscored: true
});

module.exports = Profile;
