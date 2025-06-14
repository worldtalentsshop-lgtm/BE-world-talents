/**
 * Configuración centralizada de API
 * Utiliza variables de entorno para diferentes ambientes
 */

// Obtener URLs desde variables de entorno
const getApiBaseUrl = () => {
  return process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
};

const getApiUrl = () => {
  return process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
};

const getWebSocketUrl = () => {
  return process.env.REACT_APP_WEBSOCKET_URL || 'ws://localhost:3001';
};

// URL base del API (sin /api al final)
export const API_BASE_URL = getApiBaseUrl();

// URL completa del API (con /api)
export const API_URL = getApiUrl();

// URL de WebSocket
export const WS_URL = getWebSocketUrl();

// URLs específicas para diferentes servicios
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    COUNTRIES: '/auth/countries',
    VALIDATE_PHONE: '/auth/validate-phone',
    CHANGE_PASSWORD: '/auth/change-password'
  },
  
  // User endpoints
  USER: {
    UPDATE: '/users',
    DELETE: '/users',
    PROFILE: '/users/profile'
  },
  
  // Profile endpoints
  PROFILE: {
    GET: '/profiles',
    UPDATE: '/profiles',
    UPLOAD_PICTURE: '/profiles/upload-picture'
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
  NOTIFICATIONS: {
    GET: '/notifications',
    MARK_READ: '/notifications/read',
    MARK_ALL_READ: '/notifications/read-all'
  },
  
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

// Helper para construir URLs completas con parámetros
export const buildApiUrlWithParams = (endpoint, params = {}) => {
  let url = buildApiUrl(endpoint);
  
  // Agregar parámetros de query si existen
  const queryParams = new URLSearchParams(params).toString();
  if (queryParams) {
    url += `?${queryParams}`;
  }
  
  return url;
};

// Helper para obtener headers de autenticación
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

// Helper para obtener headers para upload de archivos
export const getFileUploadHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`
    // No incluir Content-Type para FormData, el browser lo maneja automáticamente
  };
};

// Helper para verificar si estamos en desarrollo
export const isDevelopment = () => {
  return process.env.NODE_ENV === 'development' || 
         process.env.REACT_APP_ENVIRONMENT === 'development';
};

// Helper para verificar si estamos en producción
export const isProduction = () => {
  return process.env.NODE_ENV === 'production' || 
         process.env.REACT_APP_ENVIRONMENT === 'production';
};

// Log de configuración en desarrollo
if (isDevelopment()) {
  console.log('🔧 API Configuration:', {
    API_BASE_URL,
    API_URL,
    WS_URL,
    environment: process.env.REACT_APP_ENVIRONMENT
  });
}

export default {
  API_BASE_URL,
  API_URL,
  WS_URL,
  API_ENDPOINTS,
  buildApiUrl,
  buildApiUrlWithParams,
  getAuthHeaders,
  getFileUploadHeaders,
  isDevelopment,
  isProduction
};