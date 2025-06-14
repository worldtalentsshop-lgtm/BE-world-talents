const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp'); // Para redimensionar imágenes (opcional)

/**
 * 🖼️ SERVICIO DE DESCARGA Y ALMACENAMIENTO LOCAL DE IMÁGENES DE PERFIL
 * 
 * Este servicio opcional descarga las imágenes de Google/Facebook OAuth
 * y las almacena localmente para evitar dependencia de URLs externas.
 * 
 * INSTALACIÓN REQUERIDA:
 * npm install sharp (para procesamiento de imágenes)
 */

class ProfilePictureService {
  constructor() {
    this.uploadDir = path.join(__dirname, '../uploads/profile-pictures');
    this.baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
    this.maxFileSize = 5 * 1024 * 1024; // 5MB máximo
    this.allowedFormats = ['jpeg', 'jpg', 'png', 'webp'];
    
    // Crear directorio si no existe
    this.ensureUploadDirectory();
  }

  /**
   * Crear directorio de uploads si no existe
   */
  async ensureUploadDirectory() {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
    }
  }

  /**
   * Descargar imagen desde URL y almacenar localmente
   * @param {string} imageUrl - URL de la imagen (Google/Facebook)
   * @param {number} userId - ID del usuario
   * @param {string} provider - 'google' o 'facebook'
   * @returns {string} - Ruta local de la imagen guardada
   */
  async downloadAndStoreProfilePicture(imageUrl, userId, provider = 'oauth') {
    try {
      console.log(`📥 Downloading profile picture from ${provider} for user ${userId}`);
      
      // Configurar headers para la descarga
      const headers = {
        'User-Agent': 'World-Talents-App/1.0',
        'Accept': 'image/*'
      };
      
      // Descargar imagen
      const response = await axios({
        method: 'GET',
        url: imageUrl,
        responseType: 'arraybuffer',
        headers,
        timeout: 30000, // 30 segundos timeout
        maxContentLength: this.maxFileSize
      });
      
      // Verificar tipo de contenido
      const contentType = response.headers['content-type'];
      if (!contentType || !contentType.startsWith('image/')) {
        throw new Error(`Invalid content type: ${contentType}`);
      }
      
      // Generar nombre único para el archivo
      const hash = crypto.createHash('md5').update(`${userId}-${Date.now()}`).digest('hex');
      const extension = this.getFileExtension(contentType);
      const fileName = `${userId}-${provider}-${hash}.${extension}`;
      const filePath = path.join(this.uploadDir, fileName);
      
      // Procesar imagen con Sharp (redimensionar y optimizar)
      const imageBuffer = Buffer.from(response.data);
      const processedImage = await sharp(imageBuffer)
        .resize(400, 400, { 
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ 
          quality: 85,
          progressive: true
        })
        .toBuffer();
      
      // Guardar imagen procesada
      await fs.writeFile(filePath, processedImage);
      
      // Retornar URL local
      const localUrl = `${this.baseUrl}/uploads/profile-pictures/${fileName}`;
      
      console.log(`✅ Profile picture saved locally: ${fileName}`);
      return localUrl;
      
    } catch (error) {
      console.error(`❌ Error downloading profile picture from ${provider}:`, error.message);
      
      // En caso de error, retornar la URL original como fallback
      return imageUrl;
    }
  }

  /**
   * Obtener extensión de archivo basada en content-type
   */
  getFileExtension(contentType) {
    const mimeToExt = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif'
    };
    return mimeToExt[contentType] || 'jpg';
  }

  /**
   * Limpiar imágenes antiguas (opcional, para mantenimiento)
   */
  async cleanupOldImages(daysOld = 30) {
    try {
      const files = await fs.readdir(this.uploadDir);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      
      for (const file of files) {
        const filePath = path.join(this.uploadDir, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filePath);
          console.log(`🗑️ Cleaned up old profile picture: ${file}`);
        }
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  /**
   * Validar URL de imagen
   */
  isValidImageUrl(url) {
    if (!url) return false;
    
    const validDomains = [
      'lh3.googleusercontent.com',
      'lh4.googleusercontent.com', 
      'lh5.googleusercontent.com',
      'platform-lookaside.fbsbx.com',
      'scontent.xx.fbcdn.net'
    ];
    
    try {
      const urlObj = new URL(url);
      return validDomains.some(domain => urlObj.hostname.includes(domain));
    } catch {
      return false;
    }
  }
}

module.exports = new ProfilePictureService();

/* 
🔧 CÓMO USAR ESTE SERVICIO:

En authController.js, reemplazar:

  profilePicture: googleUser.picture

Por:

  profilePicture: await ProfilePictureService.downloadAndStoreProfilePicture(
    googleUser.picture, 
    user.id, 
    'google'
  )

📋 VENTAJAS:
- ✅ Imágenes almacenadas localmente
- ✅ No depende de URLs externas
- ✅ Imágenes optimizadas y redimensionadas
- ✅ Mejor rendimiento de carga
- ✅ Control total sobre las imágenes

📦 INSTALACIÓN:
npm install sharp

🚨 NOTA:
Este servicio es OPCIONAL. La implementación actual con URLs
directas de Google/Facebook funciona perfectamente.
*/