import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Alert, Button } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';
import batchTemplateService from '../../services/batchTemplateService';
import SmartSitePreview from './SmartSitePreview';
import ProxiedWebFrame from './ProxiedWebFrame';

const DeviceTemplateDisplay = ({ deviceId, template: externalTemplate, userProfile, children }) => {
  const [template, setTemplate] = useState(externalTemplate || null);
  const [loading, setLoading] = useState(!externalTemplate);
  const [iframeError, setIframeError] = useState(false);

  // Component for iframe with intelligent proxy fallback
  const EmbeddedFrame = ({ url, title, height = 600 }) => {
    const [mode, setMode] = useState('direct');
    const [hasError, setHasError] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const handleIframeError = () => {
      console.log('🚫 Direct iframe failed for:', url);
      if (mode === 'direct') {
        console.log('🔄 Switching to proxy mode...');
        setMode('proxy');
        setIsLoading(true);
        setHasError(false);
      } else {
        setHasError(true);
        setIsLoading(false);
      }
    };

    const handleIframeLoad = () => {
      console.log(`✅ Iframe loaded successfully in ${mode} mode:`, url);
      setIsLoading(false);
      setHasError(false);
    };

    // Auto-detect domains that definitely need proxy
    const alwaysProxyDomains = [
      'google.com',
      'facebook.com', 
      'instagram.com',
      'twitter.com',
      'github.com',
      'stackoverflow.com',
      'linkedin.com',
      'youtube.com',
      'amazon.com'
    ];
    
    const needsProxy = alwaysProxyDomains.some(domain => url.toLowerCase().includes(domain));
    
    // Si sabemos que necesita proxy, úsalo directamente
    React.useEffect(() => {
      if (needsProxy && mode === 'direct') {
        setMode('proxy');
      }
    }, [needsProxy, mode]);

    // Si hay error y estamos en modo preview, mostrar SmartSitePreview
    if (hasError) {
      return (
        <SmartSitePreview 
          url={url}
          onRetry={() => {
            setHasError(false);
            setIsLoading(true);
            setMode('direct');
          }}
        />
      );
    }

    // Usar ProxiedWebFrame que maneja todo automáticamente
    return (
      <ProxiedWebFrame
        url={url}
        title={title}
        height={height}
        autoProxy={true}
        onError={handleIframeError}
        onLoad={handleIframeLoad}
      />
    );
  };

  useEffect(() => {
    // Si ya tenemos template externo, no necesitamos hacer fetch
    if (externalTemplate) {
      setTemplate(externalTemplate);
      setLoading(false);
      return;
    }

    // Solo hacer fetch si tenemos deviceId y no template externo
    const fetchTemplate = async () => {
      try {
        const response = await batchTemplateService.getTemplateForDevice(deviceId);
        if (response.success && response.data.template) {
          setTemplate(response.data.template);
        }
      } catch (error) {
        console.error('Error fetching template:', error);
      } finally {
        setLoading(false);
      }
    };

    if (deviceId) {
      fetchTemplate();
    } else {
      setLoading(false);
    }
  }, [deviceId, externalTemplate]);

  // If no template or still loading, render children normally
  if (loading || !template) {
    return <>{children}</>;
  }

  // Apply template styles
  const rootStyle = {
    ...(template.colorPalette && {
      '--primary-color': template.colorPalette.primary,
      '--secondary-color': template.colorPalette.secondary,
      '--accent-color': template.colorPalette.accent,
      '--neutral-color': template.colorPalette.neutral,
      '--background-color': template.colorPalette.background,
      '--text-color': template.colorPalette.text,
    })
  };

  return (
    <Box sx={rootStyle}>
      {/* Custom CSS */}
      {template.customCSS && (
        <style dangerouslySetInnerHTML={{ __html: template.customCSS }} />
      )}

      {/* Banner */}
      {template.bannerImageUrl && template.bannerPosition === 'header' && (
        <Paper
          sx={{
            height: template.bannerHeight || 200,
            backgroundImage: `url(${template.bannerImageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 3,
            position: 'relative',
            color: 'white'
          }}
        >
          {template.bannerText && (
            <Typography 
              variant="h4" 
              component="h1"
              sx={{
                textAlign: 'center',
                textShadow: '2px 2px 4px rgba(0,0,0,0.7)',
                fontWeight: 'bold'
              }}
            >
              {template.bannerText}
            </Typography>
          )}
        </Paper>
      )}

      {/* Web embed - Top position */}
      {template.embeddedWebUrl && template.webPosition === 'top' && (
        <Box mb={3}>
          {template.webTitle && (
            <Typography variant="h6" gutterBottom>
              {template.webTitle}
            </Typography>
          )}
          {template.webDescription && (
            <Typography variant="body2" color="text.secondary" mb={2}>
              {template.webDescription}
            </Typography>
          )}
          <Paper elevation={2} sx={{ overflow: 'hidden' }}>
            <EmbeddedFrame 
              url={template.embeddedWebUrl}
              title={template.webTitle || 'Embedded Content'}
              height={600}
            />
          </Paper>
        </Box>
      )}

      {/* Main content with applied colors */}
      <Box
        sx={{
          backgroundColor: template.colorPalette?.background || 'background.paper',
          color: template.colorPalette?.text || 'text.primary',
          '& .MuiButton-contained': {
            backgroundColor: template.colorPalette?.primary || 'primary.main',
            '&:hover': {
              backgroundColor: template.colorPalette?.secondary || 'primary.dark',
            }
          },
          // Solo aplicar estilos a botones outlined si hay una paleta de colores específica
          ...(template.colorPalette?.primary && {
            '& .MuiButton-outlined:not([data-preserve-styles])': {
              borderColor: template.colorPalette.primary,
              color: template.colorPalette.primary,
            }
          }),
          '& .MuiChip-filled': {
            backgroundColor: template.colorPalette?.accent || 'success.main',
          }
        }}
      >
        {children}
      </Box>

      {/* Web embed - Bottom position */}
      {template.embeddedWebUrl && template.webPosition === 'bottom' && (
        <Box mt={3}>
          {template.webTitle && (
            <Typography variant="h6" gutterBottom>
              {template.webTitle}
            </Typography>
          )}
          {template.webDescription && (
            <Typography variant="body2" color="text.secondary" mb={2}>
              {template.webDescription}
            </Typography>
          )}
          <Paper elevation={2} sx={{ overflow: 'hidden' }}>
            <EmbeddedFrame 
              url={template.embeddedWebUrl}
              title={template.webTitle || 'Embedded Content'}
              height={600}
            />
          </Paper>
        </Box>
      )}

      {/* Banner - Footer position */}
      {template.bannerImageUrl && template.bannerPosition === 'footer' && (
        <Paper
          sx={{
            height: template.bannerHeight || 200,
            backgroundImage: `url(${template.bannerImageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mt: 3,
            position: 'relative',
            color: 'white'
          }}
        >
          {template.bannerText && (
            <Typography 
              variant="h4" 
              component="h2"
              sx={{
                textAlign: 'center',
                textShadow: '2px 2px 4px rgba(0,0,0,0.7)',
                fontWeight: 'bold'
              }}
            >
              {template.bannerText}
            </Typography>
          )}
        </Paper>
      )}

      {/* Web embed - Sidebar position */}
      {template.embeddedWebUrl && template.webPosition === 'sidebar' && (
        <Box
          sx={{
            position: 'fixed',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 300,
            zIndex: 1000
          }}
        >
          {template.webTitle && (
            <Typography variant="h6" gutterBottom>
              {template.webTitle}
            </Typography>
          )}
          <Paper elevation={4} sx={{ overflow: 'hidden' }}>
            <EmbeddedFrame 
              url={template.embeddedWebUrl}
              title={template.webTitle || 'Embedded Content'}
              height={500}
            />
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default DeviceTemplateDisplay;