/**
 * Mejora para DeviceTemplateDisplay
 * Agregar esta función al componente existente
 */

const SitePreviewFallback = ({ url, title }) => {
  return (
    <Box sx={{ p: 3, textAlign: 'center', border: '2px dashed #ccc', borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom color="primary">
        🌐 {title || 'Contenido Externo'}
      </Typography>
      
      <Typography variant="body2" sx={{ mb: 2 }}>
        Este sitio utiliza políticas de seguridad que impiden su visualización en iframe.
      </Typography>
      
      <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
          {url}
        </Typography>
      </Box>
      
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        <Button
          variant="contained"
          startIcon={<OpenInNew />}
          onClick={() => window.open(url, '_blank')}
          color="primary"
        >
          Abrir en Nueva Pestaña
        </Button>
        <Button
          variant="outlined"
          onClick={() => navigator.clipboard.writeText(url)}
          size="small"
        >
          Copiar URL
        </Button>
      </Box>
      
      <Typography variant="caption" display="block" sx={{ mt: 2, color: 'text.secondary' }}>
        💡 Tip: Algunos sitios funcionan mejor en su propia ventana
      </Typography>
    </Box>
  );
};
