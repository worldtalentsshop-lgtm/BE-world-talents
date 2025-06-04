// Backend Node.js - Actuar como proxy
app.get('/proxy/:url', async (req, res) => {
  try {
    const targetUrl = decodeURIComponent(req.params.url);
    
    // Fetch el contenido desde el servidor (como WordPress)
    const response = await axios.get(targetUrl);
    
    // Remover headers problemáticos
    let html = response.data;
    html = html.replace(/<meta[^>]*http-equiv="X-Frame-Options"[^>]*>/gi, '');
    
    // Servir el contenido modificado
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    res.status(500).send('Error loading content');
  }
});

// En React usar:
// <iframe src={`/api/proxy/${encodeURIComponent(url)}`} />
