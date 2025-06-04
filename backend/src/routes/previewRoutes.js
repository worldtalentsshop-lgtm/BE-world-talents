const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const router = express.Router();

// Get site preview metadata
const getSitePreview = async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL is required'
      });
    }

    // Validate URL
    let validUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      validUrl = `https://${url}`;
    }

    // Fetch page content
    const response = await axios.get(validUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WorldTalents-Bot/1.0; +https://worldtalents.app)'
      }
    });

    const $ = cheerio.load(response.data);

    // Extract metadata
    const metadata = {
      title: $('title').text() || 
             $('meta[property="og:title"]').attr('content') || 
             $('meta[name="title"]').attr('content') || 
             'Sin título',
      
      description: $('meta[property="og:description"]').attr('content') || 
                  $('meta[name="description"]').attr('content') || 
                  $('meta[name="twitter:description"]').attr('content') || 
                  'Sin descripción disponible',
      
      image: $('meta[property="og:image"]').attr('content') || 
            $('meta[name="twitter:image"]').attr('content') || 
            $('link[rel="apple-touch-icon"]').attr('href') || 
            $('link[rel="icon"]').attr('href'),
      
      siteName: $('meta[property="og:site_name"]').attr('content') || 
               new URL(validUrl).hostname,
      
      url: validUrl,
      favicon: $('link[rel="icon"]').attr('href') || 
              $('link[rel="shortcut icon"]').attr('href') || 
              `${new URL(validUrl).origin}/favicon.ico`
    };

    // Make relative URLs absolute
    if (metadata.image && !metadata.image.startsWith('http')) {
      const baseUrl = new URL(validUrl).origin;
      metadata.image = new URL(metadata.image, baseUrl).toString();
    }
    
    if (metadata.favicon && !metadata.favicon.startsWith('http')) {
      const baseUrl = new URL(validUrl).origin;
      metadata.favicon = new URL(metadata.favicon, baseUrl).toString();
    }

    res.json({
      success: true,
      data: metadata
    });

  } catch (error) {
    console.error('Error fetching site preview:', error.message);
    
    // Return basic info even if scraping fails
    const fallbackUrl = req.query.url;
    const hostname = fallbackUrl.includes('://') ? 
      new URL(fallbackUrl).hostname : fallbackUrl;
    
    res.json({
      success: true,
      data: {
        title: hostname,
        description: 'Vista previa no disponible',
        image: null,
        siteName: hostname,
        url: fallbackUrl.startsWith('http') ? fallbackUrl : `https://${fallbackUrl}`,
        favicon: `https://${hostname}/favicon.ico`
      }
    });
  }
};

router.get('/preview', getSitePreview);

module.exports = router;
