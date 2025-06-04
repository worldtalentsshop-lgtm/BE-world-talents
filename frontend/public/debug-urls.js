// Debug script to check URL configurations
console.log('=== URL CONFIGURATION DEBUG ===');

// Check environment variables
console.log('Environment Variables:');
console.log('REACT_APP_API_URL:', process.env.REACT_APP_API_URL);

// Check our config file
import { API_BASE_URL, API_URL } from '../src/config/api.js';
console.log('\nConfig file values:');
console.log('API_BASE_URL:', API_BASE_URL);
console.log('API_URL:', API_URL);

// Test URL construction
console.log('\nURL Construction Tests:');
console.log('Template URL:', `${API_URL}/admin/templates`);
console.log('Device Template URL:', `${API_URL}/admin/templates/device/PEN-EBC57D5654F2`);

// Check what URLs are actually being called
const originalFetch = window.fetch;
window.fetch = function(url, ...args) {
  console.log('FETCH CALL:', url);
  return originalFetch.call(this, url, ...args);
};

const originalAxiosGet = window.axios?.get;
if (window.axios) {
  window.axios.get = function(url, ...args) {
    console.log('AXIOS GET CALL:', url);
    return originalAxiosGet.call(this, url, ...args);
  };
}
