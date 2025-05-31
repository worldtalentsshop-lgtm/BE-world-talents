const { Notification, User, NfcDevice } = require('../models');
const logger = require('../utils/logger');

/**
 * Servicio para gestionar notificaciones relacionadas con dispositivos NFC
 */
class DeviceNotificationService {
  
  /**
   * Envía notificación cuando un dispositivo es deshabilitado
   */
  static async notifyDeviceDisabled(deviceId, adminUserId, reason = null) {
    try {
      // Buscar el dispositivo y su usuario
      const device = await NfcDevice.findOne({
        where: { deviceId },
        include: [{
          model: User,
          as: 'user',
          required: true // Solo si tiene usuario asignado
        }]
      });

      if (!device || !device.user) {
        logger.info(`No user to notify for disabled device: ${deviceId}`);
        return null;
      }

      // Buscar información del admin que deshabilitó
      const adminUser = await User.findByPk(adminUserId, {
        attributes: ['firstName', 'lastName', 'email']
      });

      const adminName = adminUser ? `${adminUser.firstName} ${adminUser.lastName}` : 'Administrador';

      // Crear notificación
      const notification = await Notification.create({
        userId: device.user.id,
        fromUserId: adminUserId,
        type: 'device_disabled',
        title: '🚫 Tu dispositivo NFC ha sido deshabilitado',
        message: `Tu dispositivo Pensation (${deviceId}) ha sido deshabilitado por ${adminName}. ${reason ? `Motivo: ${reason}` : 'Contacta al administrador para más información.'}`,
        data: {
          deviceId: deviceId,
          deviceType: device.deviceType,
          disabledBy: adminUserId,
          disabledAt: new Date(),
          reason: reason || null
        },
        isRead: false,
        isActionRequired: true
      });

      logger.info(`Device disabled notification sent to user ${device.user.id} for device ${deviceId}`);
      return notification;

    } catch (error) {
      logger.error('Error sending device disabled notification:', error);
      throw error;
    }
  }

  /**
   * Envía notificación cuando un dispositivo es habilitado
   */
  static async notifyDeviceEnabled(deviceId, adminUserId) {
    try {
      // Buscar el dispositivo y su usuario
      const device = await NfcDevice.findOne({
        where: { deviceId },
        include: [{
          model: User,
          as: 'user',
          required: true
        }]
      });

      if (!device || !device.user) {
        logger.info(`No user to notify for enabled device: ${deviceId}`);
        return null;
      }

      // Buscar información del admin
      const adminUser = await User.findByPk(adminUserId, {
        attributes: ['firstName', 'lastName']
      });

      const adminName = adminUser ? `${adminUser.firstName} ${adminUser.lastName}` : 'Administrador';

      // Crear notificación
      const notification = await Notification.create({
        userId: device.user.id,
        fromUserId: adminUserId,
        type: 'device_enabled',
        title: '✅ Tu dispositivo NFC ha sido habilitado',
        message: `¡Buenas noticias! Tu dispositivo Pensation (${deviceId}) ha sido habilitado nuevamente por ${adminName}. Ya puedes usarlo normalmente.`,
        data: {
          deviceId: deviceId,
          deviceType: device.deviceType,
          enabledBy: adminUserId,
          enabledAt: new Date()
        },
        isRead: false,
        isActionRequired: false
      });

      logger.info(`Device enabled notification sent to user ${device.user.id} for device ${deviceId}`);
      return notification;

    } catch (error) {
      logger.error('Error sending device enabled notification:', error);
      throw error;
    }
  }

  /**
   * Verifica el estado actual del dispositivo del usuario
   */
  static async getUserDeviceStatus(userId) {
    try {
      // PASO 1: Buscar dispositivo del usuario en sistema NFC (nueva tabla)
      const nfcDevice = await NfcDevice.findOne({
        where: { userId },
        attributes: ['deviceId', 'status', 'deviceType', 'lastUsedAt']
      });

      if (nfcDevice) {
        return {
          hasDevice: true,
          deviceId: nfcDevice.deviceId,
          status: nfcDevice.status,
          deviceType: nfcDevice.deviceType,
          lastUsed: nfcDevice.lastUsedAt,
          isDisabled: nfcDevice.status === 'disabled',
          isActive: nfcDevice.status === 'active'
        };
      }

      // PASO 2: Verificar en sistema legacy (Profile.pensationId)
      const { Profile } = require('../models');
      const profile = await Profile.findOne({
        where: { userId },
        attributes: ['pensationId', 'pensationType']
      });

      if (profile && profile.pensationId) {
        // IMPORTANTE: Verificar si el dispositivo legacy existe en NfcDevice table
        const legacyDeviceInNewSystem = await NfcDevice.findOne({
          where: { deviceId: profile.pensationId },
          attributes: ['deviceId', 'status', 'deviceType', 'lastUsedAt', 'userId']
        });

        if (legacyDeviceInNewSystem) {
          // El dispositivo legacy existe en el nuevo sistema - usar su estado real
          return {
            hasDevice: true,
            deviceId: legacyDeviceInNewSystem.deviceId,
            status: legacyDeviceInNewSystem.status,
            deviceType: legacyDeviceInNewSystem.deviceType,
            lastUsed: legacyDeviceInNewSystem.lastUsedAt,
            isDisabled: legacyDeviceInNewSystem.status === 'disabled',
            isActive: legacyDeviceInNewSystem.status === 'active',
            isLegacy: true // Flag para indicar que viene del sistema legacy
          };
        } else {
          // Dispositivo legacy que no está en nuevo sistema - considerarlo activo pero legacy
          return {
            hasDevice: true,
            deviceId: profile.pensationId,
            status: 'linked_legacy',
            deviceType: profile.pensationType || 'professional',
            lastUsed: null,
            isDisabled: false,
            isActive: true,
            isLegacy: true
          };
        }
      }

      return {
        hasDevice: false,
        deviceId: null,
        status: null,
        deviceType: null,
        lastUsed: null,
        isDisabled: false,
        isActive: false
      };

    } catch (error) {
      logger.error('Error getting user device status:', error);
      throw error;
    }
  }

  /**
   * Obtiene notificaciones pendientes relacionadas con dispositivos
   */
  static async getDeviceNotifications(userId) {
    try {
      const notifications = await Notification.findAll({
        where: {
          userId,
          type: ['device_disabled', 'device_enabled'],
          isRead: false
        },
        order: [['createdAt', 'DESC']],
        limit: 5
      });

      return notifications;
    } catch (error) {
      logger.error('Error getting device notifications:', error);
      throw error;
    }
  }
}

module.exports = DeviceNotificationService;
