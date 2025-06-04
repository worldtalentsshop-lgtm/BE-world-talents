const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BatchTemplate = sequelize.define('BatchTemplate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Template name for admin identification'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Template description'
  },
  // Web embed configuration
  embeddedWebUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'URL to embed as iframe in user interface'
  },
  webTitle: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Title displayed for embedded web content'
  },
  webDescription: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Description for embedded web content'
  },
  webPosition: {
    type: DataTypes.ENUM('top', 'bottom', 'sidebar'),
    defaultValue: 'bottom',
    comment: 'Where to display embedded web content'
  },
  // Banner configuration
  bannerImageUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'URL to banner image file'
  },  bannerText: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Text overlay on banner'
  },
  bannerPosition: {
    type: DataTypes.ENUM('header', 'footer', 'overlay'),
    defaultValue: 'header',
    comment: 'Banner display position'
  },
  bannerHeight: {
    type: DataTypes.INTEGER,
    defaultValue: 200,
    comment: 'Banner height in pixels'
  },
  // Color palette
  colorPalette: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {
      primary: '#222222',
      secondary: '#4B4E6D',
      accent: '#84DCC6',
      neutral: '#95A3B3',
      background: '#FFFFFF',
      text: '#222222'
    },
    comment: 'Color palette configuration'
  },
  // Advanced styling
  customCSS: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'custom_css', // Especificar explícitamente el nombre de la columna
    comment: 'Custom CSS for advanced styling'
  },
  // Template settings
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether template is available for use'
  },
  isDefault: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether this is the default template'
  },
  // Metadata
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Admin user who created this template'
  },  lastModifiedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Admin user who last modified this template'
  },
  usageCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of batches using this template'
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    comment: 'Additional template configuration'
  }
}, {
  tableName: 'batch_templates',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['name']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['is_default']
    },
    {
      fields: ['created_by']
    }
  ],
  hooks: {
    // Ensure only one default template
    beforeCreate: async (template) => {
      if (template.isDefault) {
        await BatchTemplate.update(
          { isDefault: false },
          { where: { isDefault: true } }
        );
      }
    },
    beforeUpdate: async (template) => {
      if (template.isDefault && template.changed('isDefault')) {
        await BatchTemplate.update(
          { isDefault: false },
          { where: { isDefault: true, id: { [require('sequelize').Op.ne]: template.id } } }
        );
      }
    }
  }
});

module.exports = BatchTemplate;