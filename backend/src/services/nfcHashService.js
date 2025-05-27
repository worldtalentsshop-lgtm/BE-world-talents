const crypto = require('crypto');
const config = require('../config/config');

class NfcHashService {
  constructor() {
    // Private key para encriptación (debería estar en variables de entorno)
    this.privateKey = process.env.NFC_PRIVATE_KEY || 'your-super-secret-nfc-key-2024';
    this.algorithm = 'aes-256-cbc';
  }

  /**
   * Genera un ID único hasheado para NFC
   * @param {string} prefix - Prefijo opcional (ej: 'PEN', 'KID')
   * @param {string} deviceType - Tipo de dispositivo
   * @returns {string} ID hasheado único
   */
  generateDeviceId(prefix = 'PEN', deviceType = 'professional') {
    // Crear timestamp único
    const timestamp = Date.now().toString();
    
    // Crear número aleatorio
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    
    // Crear string base
    const baseString = `${prefix}-${timestamp}-${random}-${deviceType}`;
    
    // Crear hash SHA-256
    const hash = crypto.createHash('sha256').update(baseString + this.privateKey).digest('hex');
    
    // Tomar los primeros 12 caracteres del hash para crear ID corto pero único
    const shortHash = hash.substring(0, 12).toUpperCase();
    
    // Formato final: PREFIX-SHORTHASH
    return `${prefix}-${shortHash}`;
  }

  /**
   * Genera múltiples IDs únicos
   * @param {number} count - Cantidad de IDs a generar
   * @param {string} prefix - Prefijo para los IDs
   * @param {string} deviceType - Tipo de dispositivo
   * @param {string} batchId - ID del lote
   * @returns {Array} Array de objetos con datos del dispositivo
   */
  generateBatch(count, prefix = 'PEN', deviceType = 'professional', batchId = null) {
    const devices = [];
    const generatedIds = new Set(); // Para evitar duplicados
    
    // Generar batch ID si no se proporciona
    if (!batchId) {
      batchId = `BATCH-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    }

    for (let i = 0; i < count; i++) {
      let deviceId;
      let attempts = 0;
      const maxAttempts = 10;

      // Generar ID único (evitar colisiones)
      do {
        deviceId = this.generateDeviceId(prefix, deviceType);
        attempts++;
      } while (generatedIds.has(deviceId) && attempts < maxAttempts);

      if (attempts >= maxAttempts) {
        throw new Error('Failed to generate unique device ID after maximum attempts');
      }

      generatedIds.add(deviceId);

      devices.push({
        deviceId,
        deviceType,
        batchId,
        profileUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pensation/setup?id=${deviceId}&source=nfc`,
        metadata: {
          generatedAt: new Date().toISOString(),
          batchIndex: i + 1,
          totalInBatch: count
        }
      });
    }

    return devices;
  }

  /**
   * Valida si un ID de dispositivo es válido
   * @param {string} deviceId - ID a validar
   * @returns {boolean} True si es válido
   */
  validateDeviceId(deviceId) {
    // Validar que no esté vacío
    if (!deviceId || typeof deviceId !== 'string') {
      return false;
    }

    // Formato más flexible: permite diferentes prefijos y longitudes
    // Ejemplos válidos: PEN-ABC123456789, V1-2913488DCC7E, TEST-123, KID-ABCDEF
    const formatRegex = /^[A-Z0-9]+-[A-F0-9]+$/i;
    
    // Validar longitud mínima y máxima
    const minLength = 5; // ej: A-1
    const maxLength = 50; // límite razonable
    
    return formatRegex.test(deviceId) && 
           deviceId.length >= minLength && 
           deviceId.length <= maxLength;
  }

  /**
   * Encripta datos sensibles del dispositivo
   * @param {string} data - Datos a encriptar
   * @returns {string} Datos encriptados
   */
  encryptDeviceData(data) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, this.privateKey);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Desencripta datos del dispositivo
   * @param {string} encryptedData - Datos encriptados
   * @returns {string} Datos desencriptados
   */
  decryptDeviceData(encryptedData) {
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipher(this.algorithm, this.privateKey);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  /**
   * Genera estadísticas para un lote de dispositivos
   * @param {Array} devices - Array de dispositivos
   * @returns {Object} Estadísticas del lote
   */
  generateBatchStats(devices) {
    return {
      total: devices.length,
      types: devices.reduce((acc, device) => {
        acc[device.deviceType] = (acc[device.deviceType] || 0) + 1;
        return acc;
      }, {}),
      generatedAt: new Date().toISOString(),
      estimatedUrls: devices.length,
      uniqueIds: new Set(devices.map(d => d.deviceId)).size
    };
  }
}

module.exports = new NfcHashService();