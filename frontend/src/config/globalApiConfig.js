/**
 * CONFIGURACIÓN GLOBAL DE API CENTRALIZADA
 * Usa variables de entorno para flexibilidad entre desarrollo y producción
 */

// URLs base desde variables de entorno con fallbacks para desarrollo
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Configuración de WebSocket
export const WEBSOCKET_URL = process.env.REACT_APP_WEBSOCKET_URL || 'ws://localhost:3001';

// Helper para construir URLs de manera consistente
const buildApiUrl = (endpoint) => `${API_URL}${endpoint}`;
const buildBaseUrl = (endpoint) => `${API_BASE_URL}${endpoint}`;

// Endpoints centralizados - todos usan la configuración de entorno
export const API_ENDPOINTS = {
  // Templates
  TEMPLATES: buildApiUrl('/admin/templates'),
  TEMPLATES_DEVICE: buildApiUrl('/admin/templates/device'),
  
  // Authentication
  AUTH_ME: buildApiUrl('/auth/me'),
  AUTH_LOGIN: buildApiUrl('/auth/login'),
  AUTH_REGISTER: buildApiUrl('/auth/register'),
  AUTH_COUNTRIES: buildApiUrl('/auth/countries'),
  AUTH_VALIDATE_PHONE: buildApiUrl('/auth/validate-phone'),
  AUTH_LOGOUT: buildApiUrl('/auth/logout'),
  AUTH_REFRESH: buildApiUrl('/auth/refresh'),
  
  // Users
  USERS: buildApiUrl('/users'),
  USER_PROFILE: buildApiUrl('/users/profile'),
  
  // Profiles
  PROFILES: buildApiUrl('/profiles'),
  
  // Events
  EVENTS: buildApiUrl('/events'),
  
  // Contacts
  CONTACTS: buildApiUrl('/contacts'),
  
  // Pensation
  PENSATION: buildApiUrl('/pensation'),
  PENSATION_LINK: buildApiUrl('/pensation/link'),
  PENSATION_UNLINK: buildApiUrl('/pensation/unlink'),
  
  // Admin
  ADMIN_NFC_USERS: buildApiUrl('/admin/nfc/users'),
  ADMIN_NFC_DEVICES: buildApiUrl('/admin/nfc/devices'),
  ADMIN_NFC_STATS: buildApiUrl('/admin/nfc/dashboard/stats'),
  
  // Notifications
  NOTIFICATIONS: buildApiUrl('/notifications'),
  
  // Dashboard
  DASHBOARD_UNREAD_COUNT: buildApiUrl('/dashboard/unread-count'),
  DASHBOARD_DEVICE_STATUS: buildApiUrl('/dashboard/device-status'),
  
  // Preview service
  PREVIEW: buildApiUrl('/preview'),
  
  // Website proxy service (WordPress-like embedding)
  WEBSITE_PROXY: buildApiUrl('/website-proxy'),
  
  // Public NFC routes (sin /api)
  NFC_API: buildBaseUrl('/nfc/api'),
  NFC_TEST: buildBaseUrl('/nfc-test'),
  
  // Uploads
  UPLOADS_PROFILE_PICTURES: buildBaseUrl('/uploads/profile-pictures')
};

// Helper para construir URLs dinámicas con parámetros
export const buildUrl = (endpoint, ...params) => {
  return endpoint.replace(/\{(\d+)\}/g, (match, index) => params[index] || match);
};

// Configuración para desarrollo vs producción
export const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Timeout por defecto para requests
export const DEFAULT_TIMEOUT = 10000;

// Headers comunes
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Log de configuración en desarrollo
if (IS_DEVELOPMENT) {
  console.log('🔧 Global API Configuration:', {
    API_BASE_URL,
    API_URL,
    WEBSOCKET_URL,
    NODE_ENV: process.env.NODE_ENV,
    endpoints: Object.keys(API_ENDPOINTS).length
  });
}

export default API_ENDPOINTS;