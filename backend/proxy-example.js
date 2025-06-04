// Ejemplo de proxy en el backend (NO recomendado para producción)
// Solo para sitios que EXPLÍCITAMENTE permiten ser proxy

const express = require('express');
const axios = require('axios');
const router = express.Router();

router.get('/proxy/:encodedUrl', async (req, res) => {
  try {
    const url = decodeURIComponent(req.params.encodedUrl);
    
    // IMPORTANTE: Solo permitir URLs específicas aprobadas
    const allowedDomains = [
      'tu-sitio-permitido.com',
      'otro-sitio-autorizado.com'
    ];
    
    const isAllowed = allowedDomains.some(domain => url.includes(domain));
    if (!isAllowed) {
      return res.status(403).json({ error: 'Dominio no autorizado para proxy' });
    }
    
    const response = await axios.get(url);
    
    // Remover headers problemáticos
    let html = response.data;
    
    // Inyectar base href para recursos relativos
    html = html.replace('<head>', `<head><base href="${url}">`);
    
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
    
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el contenido' });
  }
});

module.exports = router;
