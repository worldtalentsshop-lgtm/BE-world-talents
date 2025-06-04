/**
 * Configuración centralizada de API
 * URLs hardcodeadas para eliminar problemas de variables de entorno
 */

// URL base del API (sin /api al final)
export const API_BASE_URL = 'http://localhost:3001';

// URL completa del API (con /api)
export const API_URL = 'http://localhost:3001/api';

// URLs específicas para diferentes servicios
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    COUNTRIES: '/auth/countries',
    VALIDATE_PHONE: '/auth/validate-phone'
  },
  
  // Pensation endpoints
  PENSATION: {
    LINK: '/pensation/link',
    VERIFY: '/pensation/verify',
    STATS: '/pensation/stats',
    INTERACTION: '/pensation/interaction'
  },
  
  // Admin endpoints
  ADMIN: {
    TEMPLATES: '/admin/templates',
    TEMPLATES_DEVICE: '/admin/templates/device',
    NFC_DEVICES: '/admin/nfc/devices'
  },
  
  // Notifications
  NOTIFICATIONS: '/notifications',
  
  // Public endpoints (sin /api)
  PUBLIC: {
    NFC: '/nfc'
  }
};

// Helper para construir URLs completas
export const buildApiUrl = (endpoint) => {
  if (endpoint.startsWith('/nfc')) {
    // Los endpoints NFC no usan /api
    return `${API_BASE_URL}${endpoint}`;
  }
  return `${API_URL}${endpoint}`;
};

// Helper para obtener headers de autenticación
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export default {
  API_BASE_URL,
  API_URL,
  API_ENDPOINTS,
  buildApiUrl,
  getAuthHeaders
};
