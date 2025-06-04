import React, { useState, useEffect } from 'react';
import { Card, CardMedia, CardContent, Typography, Button, Box } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';

const SitePreview = ({ url, title, description }) => {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    // Usar un servicio de preview como LinkPreview API o crear tu propio scraper
    fetchPreview(url);
  }, [url]);

  const fetchPreview = async (url) => {
    try {
      // Ejemplo usando tu propio backend para obtener metadatos
      const response = await fetch(`/api/preview?url=${encodeURIComponent(url)}`);
      const data = await response.json();
      setPreview(data);
    } catch (error) {
      console.error('Error fetching preview:', error);
    }
  };

  return (
    <Card sx={{ maxWidth: 400, margin: 2 }}>
      {preview?.image && (
        <CardMedia
          component="img"
          height="200"
          image={preview.image}
          alt={preview.title}
        />
      )}
      <CardContent>
        <Typography variant="h6" component="div">
          {preview?.title || title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {preview?.description || description}
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Button
            variant="contained"
            startIcon={<OpenInNew />}
            onClick={() => window.open(url, '_blank')}
            fullWidth
          >
            Visitar Sitio
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SitePreview;
