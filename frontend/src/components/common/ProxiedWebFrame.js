import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Alert,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import { OpenInNew, Refresh } from '@mui/icons-material';
import { API_ENDPOINTS } from '../../config/globalApiConfig';

const ProxiedWebFrame = ({ url, title, height = 600, autoProxy = false, onError, onLoad }) => {
  const [mode, setMode] = useState(autoProxy ? 'proxy' : 'direct');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const proxyUrl = `${API_ENDPOINTS.WEBSITE_PROXY}?url=${encodeURIComponent(url)}`;
  
  const handleModeChange = (event, newMode) => {
    if (newMode !== null) {
      setMode(newMode);
      setError(false);
    }
  };

  const handleIframeLoad = () => {
    setLoading(false);
    setError(false);
    console.log(`✅ Iframe loaded successfully in ${mode} mode`);
    if (onLoad) onLoad();
  };

  const handleIframeError = () => {
    setLoading(false);
    
    // Auto-retry with proxy if direct fails
    if (mode === 'direct' && attempts === 0 && autoProxy) {
      console.log('🔄 Direct iframe failed, trying proxy...');
      setMode('proxy');
      setAttempts(1);
      setLoading(true);
      return;
    }
    
    setError(true);
    console.log(`❌ Iframe failed in ${mode} mode`);
    if (onError) onError();
  };

  return (
    <Box>
      {/* Control de modo - solo mostrar si no es automático */}
      {!autoProxy && (
        <>
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">
              Modo de carga:
            </Typography>
            <ToggleButtonGroup
              value={mode}
              exclusive
              onChange={handleModeChange}
              size="small"
            >
              <ToggleButton value="direct">
                Directo
              </ToggleButton>
              <ToggleButton value="proxy">
                Proxy (como WordPress)
              </ToggleButton>
            </ToggleButtonGroup>
            
            <Button
              size="small"
              startIcon={<Refresh />}
              onClick={() => {
                setError(false);
                setLoading(true);
                setAttempts(0);
              }}
            >
              Recargar
            </Button>
          </Box>

          {/* Explicación del modo actual */}
          <Alert 
            severity={mode === 'direct' ? 'warning' : 'info'} 
            sx={{ mb: 2 }}
          >
            <Typography variant="body2">
              {mode === 'direct' ? (
                <>
                  <strong>Modo Directo:</strong> Carga el sitio directamente (puede fallar por X-Frame-Options)
                </>
              ) : (
                <>
                  <strong>Modo Proxy:</strong> Carga el sitio a través de nuestro servidor (como WordPress)
                </>
              )}
            </Typography>
          </Alert>
        </>
      )}

      {/* Modo automático - información eliminada por request del usuario */}
      {autoProxy && mode === 'proxy' && (
        // Mensaje eliminado - ya no mostrar info sobre proxy
        null
      )}

      {/* Loading indicator */}
      {loading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <CircularProgress size={20} />
          <Typography variant="body2">
            Cargando {mode === 'proxy' ? 'a través de proxy...' : 'directamente...'}
          </Typography>
        </Box>
      )}

      {/* Error state */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            ❌ No se pudo cargar en modo {mode === 'direct' ? 'directo' : 'proxy'}
          </Typography>
          {mode === 'direct' && (
            <Typography variant="body2">
              💡 Prueba el modo "Proxy" para evitar restricciones de X-Frame-Options
            </Typography>
          )}
          <Box sx={{ mt: 1 }}>
            <Button
              size="small"
              startIcon={<OpenInNew />}
              onClick={() => window.open(url, '_blank')}
            >
              Abrir en nueva pestaña
            </Button>
          </Box>
        </Alert>
      )}

      {/* Iframe */}
      <Box sx={{ 
        border: '1px solid #ddd', 
        borderRadius: 1,
        overflow: 'hidden',
        minHeight: height 
      }}>
        <iframe
          key={`${mode}-${url}`} // Force re-render on mode change
          src={mode === 'proxy' ? proxyUrl : url}
          width="100%"
          height={height}
          style={{ 
            border: 'none',
            display: error ? 'none' : 'block'
          }}
          title={title || 'External Content'}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-top-navigation"
        />
      </Box>

      {/* Info adicional */}
      <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
        🔗 URL: {mode === 'proxy' ? 'Proxy → ' + url : url}
      </Typography>
    </Box>
  );
};

export default ProxiedWebFrame;
