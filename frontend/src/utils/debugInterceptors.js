/**
 * Advanced debugging utilities
 * Solo usar si el problema persiste después del rebuild
 */

// Interceptor global para axios para capturar TODAS las llamadas
const originalAxios = window.axios;
if (originalAxios) {
  originalAxios.interceptors.request.use(
    (config) => {
      console.log('🌐 AXIOS REQUEST:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullUrl: config.baseURL ? `${config.baseURL}${config.url}` : config.url
      });
      return config;
    },
    (error) => {
      console.error('🚨 AXIOS REQUEST ERROR:', error);
      return Promise.reject(error);
    }
  );

  originalAxios.interceptors.response.use(
    (response) => {
      console.log('✅ AXIOS RESPONSE:', {
        status: response.status,
        url: response.config.url,
        fullUrl: response.config.baseURL ? `${response.config.baseURL}${response.config.url}` : response.config.url
      });
      return response;
    },
    (error) => {
      console.error('❌ AXIOS RESPONSE ERROR:', {
        status: error.response?.status,
        url: error.config?.url,
        fullUrl: error.config?.baseURL ? `${error.config.baseURL}${error.config.url}` : error.config?.url,
        message: error.message
      });
      return Promise.reject(error);
    }
  );
}

// Interceptor para fetch
const originalFetch = window.fetch;
window.fetch = function(url, options) {
  console.log('🌐 FETCH REQUEST:', {
    url: url,
    method: options?.method || 'GET'
  });
  
  return originalFetch.call(this, url, options)
    .then(response => {
      console.log('✅ FETCH RESPONSE:', {
        status: response.status,
        url: url
      });
      return response;
    })
    .catch(error => {
      console.error('❌ FETCH ERROR:', {
        url: url,
        error: error.message
      });
      throw error;
    });
};

console.log('🔧 Advanced debugging interceptors loaded');
