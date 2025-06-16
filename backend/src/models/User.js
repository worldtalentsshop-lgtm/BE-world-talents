const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const sequelize = require('../config/database');

// Helper function to generate unique external ID
const generateExternalId = () => {
  // Generar ID basado en timestamp + random para unicidad
  const timestamp = Date.now().toString(36); // Base36 para compactar
  const random = crypto.randomBytes(8).toString('hex'); // 16 chars
  return `u_${timestamp}_${random.substring(0, 8)}`; // Formato: u_timestamp_random
};

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  externalId: {
    type: DataTypes.STRING(32),
    allowNull: true, // Permitir NULL temporalmente para migración
    unique: true,
    comment: 'Public-safe external identifier for URLs'
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true, // Agregar restricción única
    validate: {
      isValidPhoneNumber(value) {
        if (value && value.trim() !== '') {
          // Validación básica de formato internacional
          const phoneRegex = /^\+[1-9]\d{1,14}$/;
          if (!phoneRegex.test(value)) {
            throw new Error('Phone number must be in international format (+1234567890)');
          }
        }
      }
    }
  },
  country: {
    type: DataTypes.STRING(2), // Código ISO de 2 letras (US, ES, AR, etc.)
    allowNull: true,
    validate: {
      isISO2CountryCode(value) {
        if (value && value.trim() !== '') {
          const countryRegex = /^[A-Z]{2}$/;
          if (!countryRegex.test(value)) {
            throw new Error('Country must be a valid ISO 2-letter code (e.g., US, ES, AR)');
          }
        }
      }
    }
  },
  countryName: {
    type: DataTypes.STRING(100), // Nombre completo del país
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  verificationToken: {
    type: DataTypes.STRING,
    allowNull: true
  },
  resetPasswordToken: {
    type: DataTypes.STRING,
    allowNull: true
  },
  resetPasswordExpires: {
    type: DataTypes.DATE,
    allowNull: true
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true
  },
  profilePicture: {
    type: DataTypes.STRING,
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('user', 'admin', 'super_admin'),
    defaultValue: 'user'
  },
  permissions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  theme: {
    type: DataTypes.ENUM('light', 'dark', 'auto'),
    defaultValue: 'dark',
    comment: 'User preferred theme: light, dark, or auto (system)'
  }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true, // Usar snake_case para columnas
  hooks: {
    beforeCreate: async (user) => {
      // Generar external ID único
      if (!user.externalId) {
        user.externalId = generateExternalId();
      }
      
      // Forzar dark mode por defecto si no se especifica
      if (!user.theme) {
        user.theme = 'dark';
      }
      
      // Hash password
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 10);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 10);
      }
    }
  }
});

// Instance methods
User.prototype.validatePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

User.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  delete values.password;
  delete values.verificationToken;
  delete values.resetPasswordToken;
  delete values.resetPasswordExpires;
  return values;
};

// Class methods
User.findByEmail = async function(email) {
  return await this.findOne({ where: { email } });
};

User.findByPhoneNumber = async function(phoneNumber) {
  return await this.findOne({ where: { phoneNumber } });
};

User.findByExternalId = async function(externalId) {
  return await this.findOne({ where: { externalId } });
};

module.exports = User;
