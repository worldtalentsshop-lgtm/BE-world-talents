import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Button, 
  Skeleton,
  Alert,
  Chip,
  Avatar,
  Divider
} from '@mui/material';
import { 
  OpenInNew, 
  ContentCopy, 
  Language,
  CheckCircle,
  Error as ErrorIcon,
  Public
} from '@mui/icons-material';
import { API_ENDPOINTS } from '../../config/globalApiConfig';

const SmartSitePreview = ({ url, onRetry }) => {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPreview();
  }, [url]);

  const fetchPreview = async () => {
    try {
      setLoading(true);
      setError(false);
      
      const response = await fetch(
        `${API_ENDPOINTS.PREVIEW}?url=${encodeURIComponent(url)}`
      );
      const data = await response.json();
      
      if (data.success) {
        setPreview(data.data);
      } else {
        setError(true);
        // Fallback local
        createLocalPreview();
      }
    } catch (err) {
      console.error('Error fetching preview:', err);
      createLocalPreview();
    } finally {
      setLoading(false);
    }
  };

  const createLocalPreview = () => {
    try {
      const hostname = url.includes('://') ? new URL(url).hostname : url;
      setPreview({
        title: hostname.replace('www.', '').replace('.com', '').replace(/\./g, ' ').toUpperCase(),
        description: `Sitio web: ${hostname}`,
        siteName: hostname,
        url: url.startsWith('http') ? url : `https://${url}`,
        domain: hostname,
        accessible: null
      });
    } catch {
      setError(true);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(preview?.url || url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Error copying to clipboard:', err);
    }
  };

  if (loading) {
    return (
      <Card sx={{ maxWidth: '100%', margin: 2, border: '2px dashed #2196f3' }}>
        <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Language />
          <Typography variant="h6">Cargando vista previa...</Typography>
        </Box>
        <CardContent>
          <Skeleton variant="text" sx={{ fontSize: '1.5rem' }} />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="60%" />
          <Box sx={{ mt: 2 }}>
            <Skeleton variant="rectangular" width="100%" height={36} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ 
      maxWidth: '100%', 
      margin: 2, 
      border: '2px dashed #2196f3',
      boxShadow: '0 4px 12px rgba(33, 150, 243, 0.1)'
    }}>
      {/* Header */}
      <Box sx={{ 
        p: 2, 
        bgcolor: 'primary.main', 
        color: 'white', 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1 
      }}>
        <Public />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Sitio Web Externo
        </Typography>
        {preview?.accessible === true && (
          <Chip 
            icon={<CheckCircle sx={{ fontSize: 16 }} />}
            label="Disponible" 
            size="small" 
            sx={{ bgcolor: 'rgba(76, 175, 80, 0.2)', color: 'white' }}
          />
        )}
        {preview?.accessible === false && (
          <Chip 
            icon={<ErrorIcon sx={{ fontSize: 16 }} />}
            label="No disponible" 
            size="small" 
            sx={{ bgcolor: 'rgba(244, 67, 54, 0.2)', color: 'white' }}
          />
        )}
      </Box>

      <CardContent>
        {/* Título y dominio */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
          <Avatar
            sx={{ 
              width: 56, 
              height: 56, 
              bgcolor: 'primary.light',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              border: '3px solid',
              borderColor: 'primary.main'
            }}
          >
            {preview?.title ? preview.title.charAt(0) : '🌐'}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h5" component="div" gutterBottom sx={{ fontWeight: 'bold' }}>
              {preview?.title || 'Sitio Web'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Language sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                {preview?.domain || 'Dominio no disponible'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Descripción */}
        <Typography variant="body1" color="text.primary" sx={{ mb: 2, lineHeight: 1.6 }}>
          {preview?.description || 'Vista previa no disponible. Haz clic en "Abrir Sitio" para visitar la página.'}
        </Typography>

        {/* Características del sitio */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            <Chip 
              icon={<Language />} 
              label={preview?.protocol?.replace(':', '') || 'HTTPS'} 
              size="small" 
              color="primary" 
              variant="outlined"
            />
            {preview?.pathname && preview.pathname !== '/' && (
              <Chip 
                label={`Página: ${preview.pathname}`} 
                size="small" 
                color="secondary" 
                variant="outlined"
              />
            )}
            <Chip 
              label="Sitio Externo" 
              size="small" 
              color="info" 
              variant="outlined"
            />
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* URL */}
        <Box sx={{ 
          mb: 2, 
          p: 2, 
          bgcolor: 'grey.50', 
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'grey.200',
          position: 'relative'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Language sx={{ fontSize: 18, color: 'primary.main' }} />
            <Typography variant="body2" color="primary.main" sx={{ fontWeight: 'bold' }}>
              URL del sitio web:
            </Typography>
          </Box>
          <Box sx={{
            bgcolor: 'white',
            p: 1.5,
            borderRadius: 1,
            border: '1px solid',
            borderColor: 'grey.300',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <Typography 
              variant="body2" 
              sx={{ 
                fontFamily: 'monospace', 
                fontSize: '0.9rem',
                wordBreak: 'break-all',
                color: 'primary.dark',
                fontWeight: 'medium'
              }}
            >
              {preview?.url || url}
            </Typography>
          </Box>
        </Box>

        {/* Estado de accesibilidad */}
        {preview?.accessible !== null && (
          <Alert 
            severity={preview.accessible ? "success" : "warning"} 
            sx={{ mb: 2 }}
          >
            <Typography variant="body2">
              {preview.accessible 
                ? "✅ El sitio está disponible y responde correctamente"
                : "⚠️ El sitio puede no estar disponible o tener restricciones de acceso"
              }
            </Typography>
          </Alert>
        )}

        {/* Información sobre iframe blocking */}
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>🛡️ Políticas de seguridad:</strong> Este sitio no permite ser mostrado en iframe 
            debido a configuraciones de X-Frame-Options o Content Security Policy.
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
            💡 <strong>Consejo:</strong> Esto es normal para muchos sitios web comerciales y es una medida de seguridad contra ataques de clickjacking.
          </Typography>
        </Alert>

        {/* Información técnica adicional */}
        <Box sx={{ 
          p: 2, 
          bgcolor: 'grey.50', 
          borderRadius: 1, 
          border: '1px dashed', 
          borderColor: 'grey.300',
          mb: 2
        }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 'medium' }}>
            📋 Información técnica:
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • <strong>Protocolo:</strong> {preview?.protocol || 'HTTPS'}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • <strong>Dominio:</strong> {preview?.domain || 'No disponible'}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • <strong>Ruta:</strong> {preview?.pathname || '/'}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • <strong>Estado:</strong> Sitio externo no embebible
            </Typography>
          </Box>
        </Box>

        {/* Botones de acción */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<OpenInNew />}
            onClick={() => window.open(preview?.url || url, '_blank')}
            color="primary"
            size="large"
            sx={{ 
              flexGrow: 1,
              minWidth: '200px',
              fontWeight: 'bold',
              py: 1.5
            }}
          >
            Visitar Sitio Web
          </Button>
          <Button
            variant="outlined"
            startIcon={<ContentCopy />}
            onClick={copyToClipboard}
            color={copied ? "success" : "primary"}
            sx={{ 
              minWidth: '120px',
              fontWeight: 'medium'
            }}
          >
            {copied ? "¡Copiado!" : "Copiar URL"}
          </Button>
        </Box>
        
        {/* Botón de reintentar iframe separado */}
        {onRetry && (
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Button
              variant="text"
              onClick={onRetry}
              color="secondary"
              size="small"
              sx={{ textTransform: 'none' }}
            >
              🔄 Intentar mostrar en iframe nuevamente
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default SmartSitePreview;
