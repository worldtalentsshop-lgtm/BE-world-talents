const express = require('express');
const router = express.Router();

// Simple site preview without external dependencies
const getSitePreview = async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ success: false, error: 'URL is required' });
    }

    let validUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      validUrl = `https://${url}`;
    }

    const urlObj = new URL(validUrl);
    const hostname = urlObj.hostname;
    
    const basicPreview = {
      title: hostname.replace('www.', '').split('.')[0].toUpperCase(),
      description: `Sitio web: ${hostname}`,
      image: null,
      siteName: hostname,
      url: validUrl,
      favicon: `${urlObj.origin}/favicon.ico`,
      domain: hostname,
      protocol: urlObj.protocol,
      pathname: urlObj.pathname
    };

    res.json({ success: true, data: basicPreview });

  } catch (error) {
    console.error('Error getting site preview:', error.message);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// Website proxy service - Enhanced implementation with ALL domains allowed
const websiteProxy = async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).send('<h1>Error: URL requerida</h1>');
    }

    // ✅ PERMITIR TODOS LOS DOMINIOS - Sin restricciones
    // Comentario: La función isAllowedDomain ahora siempre devuelve true
    const isAllowedDomain = (targetUrl) => {
      try {
        // Validar que es una URL válida
        new URL(targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`);
        return true; // ✅ Permitir TODOS los dominios
      } catch (error) {
        return false; // ❌ Solo rechazar URLs malformadas
      }
    };
    
    const isAllowed = isAllowedDomain(url);
    
    if (!isAllowed) {
      return res.status(400).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>URL Inválida</title>
            <style>
              body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
              .error { background: #ffebee; border: 1px solid #f44336; border-radius: 4px; padding: 20px; }
            </style>
          </head>
          <body>
            <div class="error">
              <h2>❌ URL Inválida</h2>
              <p><strong>URL solicitada:</strong> <code>${url}</code></p>
              <p>La URL proporcionada no tiene un formato válido.</p>
              <p><strong>Formato esperado:</strong> <code>https://ejemplo.com</code> o <code>ejemplo.com</code></p>
            </div>
          </body>
        </html>
      `);
    }

    // Por ahora, simplemente redirigir - esto es funcional básico
    const targetUrl = url.startsWith('http') ? url : `https://${url}`;
    
    // HTML mejorado con mejor manejo de errores y debug
    const proxyHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Proxy: ${new URL(targetUrl).hostname}</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body, html { margin: 0; padding: 0; height: 100%; overflow: hidden; font-family: Arial, sans-serif; }
            iframe { width: 100%; height: 100vh; border: none; }
            .loading { 
              display: flex; 
              justify-content: center; 
              align-items: center; 
              height: 100vh; 
              background: #f5f5f5;
              flex-direction: column;
            }
            .error {
              display: none;
              text-align: center;
              padding: 20px;
              background: #ffebee;
              border: 1px solid #f44336;
              margin: 20px;
              border-radius: 4px;
            }
            .debug-info {
              margin-top: 20px;
              padding: 10px;
              background: #f0f0f0;
              border-radius: 4px;
              font-size: 12px;
              max-width: 600px;
            }
            .loading-spinner {
              border: 3px solid #f3f3f3;
              border-top: 3px solid #3498db;
              border-radius: 50%;
              width: 30px;
              height: 30px;
              animation: spin 1s linear infinite;
              margin-bottom: 20px;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          </style>
        </head>
        <body>
          <div class="loading" id="loading">
            <div class="loading-spinner"></div>
            <div>
              <h3>🔄 Cargando sitio web a través de proxy...</h3>
              <p><strong>Destino:</strong> ${targetUrl}</p>
              <div class="debug-info">
                <strong>Debug Info:</strong><br>
                • Timestamp: ${new Date().toISOString()}<br>
                • User Agent: ${req.get('User-Agent') || 'Unknown'}<br>
                • Referrer: ${req.get('Referer') || 'Direct'}<br>
                • IP: ${req.ip || 'Unknown'}
              </div>
            </div>
          </div>
          
          <div class="error" id="error">
            <h3>❌ Error al cargar el sitio</h3>
            <p>El sitio <strong>${targetUrl}</strong> no pudo cargarse a través del proxy.</p>
            <p><strong>Posibles causas:</strong></p>
            <ul style="text-align: left; display: inline-block;">
              <li>El sitio bloquea su carga en iframes (X-Frame-Options)</li>
              <li>Políticas de seguridad del sitio (CSP)</li>
              <li>El sitio está temporalmente no disponible</li>
            </ul>
            <button onclick="window.open('${targetUrl}', '_blank')" style="padding: 10px 20px; margin: 10px; cursor: pointer;">
              🔗 Abrir en nueva pestaña
            </button>
            <button onclick="location.reload()" style="padding: 10px 20px; margin: 10px; cursor: pointer;">
              🔄 Reintentar
            </button>
          </div>
          
          <iframe id="targetFrame" src="${targetUrl}" style="display:none;"></iframe>
          
          <script>
            const loading = document.getElementById('loading');
            const error = document.getElementById('error');
            const iframe = document.getElementById('targetFrame');
            
            let loadTimeout;
            let hasLoaded = false;
            
            iframe.onload = function() {
              if (!hasLoaded) {
                hasLoaded = true;
                loading.style.display = 'none';
                this.style.display = 'block';
                clearTimeout(loadTimeout);
                console.log('✅ Iframe loaded successfully');
              }
            };
            
            iframe.onerror = function() {
              console.error('❌ Iframe failed to load');
              showError();
            };
            
            function showError() {
              loading.style.display = 'none';
              error.style.display = 'block';
              clearTimeout(loadTimeout);
            }
            
            // Timeout después de 10 segundos
            loadTimeout = setTimeout(() => {
              if (!hasLoaded) {
                console.warn('⏰ Loading timeout - showing iframe anyway');
                loading.style.display = 'none';
                iframe.style.display = 'block';
              }
            }, 10000);
            
            // Log para debugging
            console.log('🚀 Proxy initialized:', {
              target: '${targetUrl}',
              timestamp: new Date().toISOString(),
              userAgent: navigator.userAgent
            });
          </script>
        </body>
      </html>
    `;
    
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    res.send(proxyHtml);

  } catch (error) {
    console.error('Proxy error:', error.message);
    res.status(500).send(`<h1>Error: ${error.message}</h1>`);
  }
};

// Endpoint para obtener configuración de proxy (ahora permite todos los dominios)
const getProxyConfig = (req, res) => {
  res.json({
    success: true,
    config: {
      allowAllDomains: true,
      message: 'All domains are now allowed through the proxy',
      proxyEndpoint: '/api/website-proxy',
      usage: 'Add ?url=any-website.com to test the proxy'
    }
  });
};

router.get('/preview', getSitePreview);
router.get('/website-proxy', websiteProxy);
router.get('/proxy-config', getProxyConfig);

module.exports = router;
