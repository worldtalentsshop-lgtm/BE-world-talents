// Global URL Configuration Fix
// This file ensures all API calls use consistent URLs

const API_BASE_URL = 'http://localhost:3001';

// Override any existing configurations
window.API_CONFIG = {
    BASE_URL: API_BASE_URL,
    API_URL: `${API_BASE_URL}/api`,
    
    // Helper to build URLs
    buildUrl: (endpoint) => {
        if (endpoint.startsWith('/api/')) {
            return `${API_BASE_URL}${endpoint}`;
        }
        if (endpoint.startsWith('/')) {
            return `${API_BASE_URL}/api${endpoint}`;
        }
        return `${API_BASE_URL}/api/${endpoint}`;
    }
};

// Log for debugging
console.log('API Configuration loaded:', window.API_CONFIG);
