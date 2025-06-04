import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Card, 
  CardMedia, 
  CardContent, 
  Typography, 
  Button, 
  Skeleton,
  Alert,
  Chip,
  Avatar
} from '@mui/material';
import { 
  OpenInNew, 
  ContentCopy, 
  Language,
  Error as ErrorIcon 
} from '@mui/icons-material';
import { API_ENDPOINTS } from '../../config/globalApiConfig';

const SitePreview = ({ url, onRetry }) => {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchPreview();
  }, [url]);

  const fetchPreview = async () => {
    try {
      setLoading(true);
      setError(false);
      
      // TEMPORARY: Skip backend call and use URL parsing
      const hostname = url.includes('://') ? new URL(url).hostname : url;
      
      // Create fallback preview data
      const fallbackPreview = {
        title: hostname.replace('www.', '').replace('.com', '').replace('.', ' ').toUpperCase(),
        description: `Sitio web: ${hostname}`,
        image: null,
        siteName: hostname,
        url: url.startsWith('http') ? url : `https://${url}`,
        favicon: `https://${hostname}/favicon.ico`
      };
      
      setPreview(fallbackPreview);
      
      /* 
      // TODO: Re-enable when backend preview service is working
      const response = await fetch(
        `${API_ENDPOINTS.PREVIEW}?url=${encodeURIComponent(url)}`
      );
      const data = await response.json();
      
      if (data.success) {
        setPreview(data.data);
      } else {
        setError(true);
      }
      */
    } catch (err) {
      console.error('Error fetching preview:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(preview?.url || url);
      // Podrías agregar un toast aquí
    } catch (err) {
      console.error('Error copying to clipboard:', err);
    }
  };

  if (loading) {
    return (
      <Card sx={{ maxWidth: '100%', margin: 2 }}>
        <Skeleton variant="rectangular" width="100%" height={200} />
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
    <Card sx={{ maxWidth: '100%', margin: 2, border: '2px dashed #2196f3' }}>
      {/* Header con ícono de sitio */}
      <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
        <Language />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Vista Previa del Sitio
        </Typography>
        <Chip 
          label="Contenido Externo" 
          size="small" 
          sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
        />
      </Box>

      {/* Imagen del sitio */}
      {preview?.image && (
        <CardMedia
          component="img"
          height="200"
          image={preview.image}
          alt={preview.title}
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      )}

      <CardContent>
        {/* Título y favicon */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}>
          {preview?.favicon && (
            <Avatar
              src={preview.favicon}
              sx={{ width: 24, height: 24, mt: 0.5 }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            >
              <Language sx={{ fontSize: 16 }} />
            </Avatar>
          )}
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div" gutterBottom>
              {preview?.title || 'Sin título'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {preview?.siteName || new URL(preview?.url || url).hostname}
            </Typography>
          </Box>
        </Box>

        {/* Descripción */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {preview?.description || 'Descripción no disponible'}
        </Typography>

        {/* URL */}
        <Box sx={{ 
          mb: 2, 
          p: 1, 
          bgcolor: 'grey.100', 
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'grey.300'
        }}>
          <Typography 
            variant="body2" 
            sx={{ 
              fontFamily: 'monospace', 
              fontSize: '0.8rem',
              wordBreak: 'break-all'
            }}
          >
            🔗 {preview?.url || url}
          </Typography>
        </Box>

        {/* Botones de acción */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<OpenInNew />}
            onClick={() => window.open(preview?.url || url, '_blank')}
            color="primary"
            fullWidth={window.innerWidth < 600}
          >
            Abrir Sitio
          </Button>
          <Button
            variant="outlined"
            startIcon={<ContentCopy />}
            onClick={copyToClipboard}
            size="small"
          >
            Copiar URL
          </Button>
          {onRetry && (
            <Button
              variant="outlined"
              onClick={onRetry}
              size="small"
              color="secondary"
            >
              Reintentar Iframe
            </Button>
          )}
        </Box>

        {/* Información adicional */}
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2">
            💡 Este sitio no puede ser mostrado en iframe debido a políticas de seguridad.
            Haz clic en "Abrir Sitio" para verlo en una nueva pestaña.
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default SitePreview;
