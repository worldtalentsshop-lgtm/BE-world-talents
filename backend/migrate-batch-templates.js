// ⚡ CARGA DE VARIABLES DE ENTORNO PRIMERO
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Solo cargar .env.local si existe y no estamos en Docker
const envLocalPath = path.join(__dirname, '.env.local');
const isInDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';

if (!isInDocker && fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const { sequelize } = require('./src/models');

async function runMigration() {
  try {
    console.log('🚀 Iniciando migración de BatchTemplate...');

    // Test database connection first
    await sequelize.authenticate();
    console.log('✅ Conexión a base de datos establecida');

    // Check if table already exists
    const [results] = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() 
      AND table_name = 'batch_templates'
    `);

    if (results[0].count > 0) {
      console.log('⚠️  La tabla batch_templates ya existe. Omitiendo creación...');
    } else {
      // Create batch_templates table
      await sequelize.query(`
        CREATE TABLE batch_templates (
          id int NOT NULL AUTO_INCREMENT,
          name varchar(255) NOT NULL COMMENT 'Template name for admin identification',
          description text COMMENT 'Template description',
          embedded_web_url varchar(500) DEFAULT NULL COMMENT 'URL to embed as iframe in user interface',
          web_title varchar(255) DEFAULT NULL COMMENT 'Title displayed for embedded web content',
          web_description text COMMENT 'Description for embedded web content',
          web_position enum('top','bottom','sidebar') DEFAULT 'bottom' COMMENT 'Where to display embedded web content',
          banner_image_url varchar(500) DEFAULT NULL COMMENT 'URL to banner image file',
          banner_text varchar(255) DEFAULT NULL COMMENT 'Text overlay on banner',
          banner_position enum('header','footer','overlay') DEFAULT 'header' COMMENT 'Banner display position',
          banner_height int DEFAULT 200 COMMENT 'Banner height in pixels',
          color_palette json DEFAULT NULL COMMENT 'Color palette configuration',
          custom_css text COMMENT 'Custom CSS for advanced styling',
          is_active tinyint(1) DEFAULT 1 COMMENT 'Whether template is available for use',
          is_default tinyint(1) DEFAULT 0 COMMENT 'Whether this is the default template',
          created_by int NOT NULL COMMENT 'Admin user who created this template',
          last_modified_by int DEFAULT NULL COMMENT 'Admin user who last modified this template',
          usage_count int DEFAULT 0 COMMENT 'Number of batches using this template',
          metadata json DEFAULT NULL COMMENT 'Additional template configuration',
          created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_name (name),
          KEY idx_is_active (is_active),
          KEY idx_is_default (is_default),
          KEY idx_created_by (created_by),
          CONSTRAINT fk_templates_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT,
          CONSTRAINT fk_templates_last_modified_by FOREIGN KEY (last_modified_by) REFERENCES users (id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log('✅ Tabla batch_templates creada exitosamente');
    }

    // Check if template_id column exists in nfc_devices
    const [columnResults] = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.columns 
      WHERE table_schema = DATABASE() 
      AND table_name = 'nfc_devices' 
      AND column_name = 'template_id'
    `);

    if (columnResults[0].count > 0) {
      console.log('⚠️  La columna template_id ya existe en nfc_devices. Omitiendo...');
    } else {
      // Add template_id column to nfc_devices
      await sequelize.query(`
        ALTER TABLE nfc_devices 
        ADD COLUMN template_id int DEFAULT NULL COMMENT 'Template used for this device batch' 
        AFTER batch_id
      `);

      await sequelize.query(`
        ALTER TABLE nfc_devices 
        ADD CONSTRAINT fk_nfc_devices_template 
        FOREIGN KEY (template_id) REFERENCES batch_templates (id) ON DELETE SET NULL
      `);

      await sequelize.query(`
        ALTER TABLE nfc_devices 
        ADD KEY idx_template_id (template_id)
      `);
      console.log('✅ Columna template_id agregada a nfc_devices');
    }

    // Insert default template
    const [templateExists] = await sequelize.query(`
      SELECT COUNT(*) as count FROM batch_templates WHERE name = 'World Talents Default'
    `);

    if (templateExists[0].count === 0) {
      await sequelize.query(`
        INSERT INTO batch_templates (
          name,
          description,
          color_palette,
          is_default,
          is_active,
          created_by,
          usage_count,
          metadata
        ) VALUES (
          'World Talents Default',
          'Default template with World Talents branding and color scheme',
          JSON_OBJECT(
            'primary', '#222222',
            'secondary', '#4B4E6D', 
            'accent', '#84DCC6',
            'neutral', '#95A3B3',
            'background', '#FFFFFF',
            'text', '#222222'
          ),
          1,
          1,
          1,
          0,
          JSON_OBJECT('version', '1.0', 'type', 'system_default')
        )
      `);
      console.log('✅ Template por defecto creado');
    } else {
      console.log('⚠️  Template por defecto ya existe. Omitiendo...');
    }

    console.log('🎉 Migración completada exitosamente!');
  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    // En entorno Docker, no queremos que falle el inicio del contenedor
    // si la migración ya fue ejecutada anteriormente
    if (error.message && error.message.includes('already exists')) {
      console.log('⚠️  Migraciones ya aplicadas, continuando...');
      return;
    }
    throw error;
  } finally {
    // Close database connection
    if (sequelize) {
      await sequelize.close();
    }
  }
}

// Execute migration if called directly
if (require.main === module) {
  runMigration()
    .then(() => {
      console.log('✅ Migración ejecutada exitosamente');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error en migración:', error);
      process.exit(1);
    });
}

module.exports = { runMigration };