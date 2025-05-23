import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Alert
} from '@mui/material';
import { QrCode, Download, Print } from '@mui/icons-material';

// Simple QR Code generator component (you could use react-qr-code library)
const QRCodeDisplay = ({ value, size = 200 }) => {
  // For demo purposes, showing placeholder
  // In production, use: import QRCode from 'react-qr-code';
  return (
    <Box
      sx={{
        width: size,
        height: size,
        border: '2px solid #84DCC6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f5f5f5',
        margin: '0 auto'
      }}
    >
      <Typography variant="body2" color="text.secondary" textAlign="center">
        QR Code for:<br />
        <strong>{value}</strong><br />
        <small>(Install react-qr-code for actual QR)</small>
      </Typography>
    </Box>
  );
};

const PensationQRGenerator = () => {
  const [pensationId, setPensationId] = useState('');
  const [deviceType, setDeviceType] = useState('professional');
  const [qrGenerated, setQrGenerated] = useState(false);

  const generateQR = () => {
    if (!pensationId.trim()) {
      return;
    }
    setQrGenerated(true);
  };

  const generateRandomId = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    const newId = `PEN-${timestamp}-${random}`.toUpperCase();
    setPensationId(newId);
  };

  const downloadQR = () => {
    // Implementation for downloading QR code
    console.log('Download QR for:', pensationId);
  };

  const printQR = () => {
    // Implementation for printing QR code
    window.print();
  };

  const qrUrl = `${window.location.origin}/nfc/${pensationId}`;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Pensation Device QR Generator
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Device Configuration
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                label="Pensation Device ID"
                value={pensationId}
                onChange={(e) => setPensationId(e.target.value)}
                placeholder="e.g., PEN-2024-ABC123"
                sx={{ mb: 2 }}
              />
              <Button 
                variant="outlined" 
                onClick={generateRandomId}
                fullWidth
              >
                Generate Random ID
              </Button>
            </Box>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Device Type</InputLabel>
              <Select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                label="Device Type"
              >
                <MenuItem value="professional">Professional</MenuItem>
                <MenuItem value="kids">Kids</MenuItem>
                <MenuItem value="kids-plus">Kids Plus</MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="contained"
              fullWidth
              startIcon={<QrCode />}
              onClick={generateQR}
              disabled={!pensationId.trim()}
            >
              Generate QR Code
            </Button>

            {qrGenerated && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>Setup URL:</strong><br />
                  {qrUrl}
                </Typography>
              </Alert>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          {qrGenerated && (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Device QR Code
              </Typography>
              
              <QRCodeDisplay value={qrUrl} size={250} />
              
              <Typography variant="body2" sx={{ mt: 2, mb: 3 }}>
                Device: <strong>{pensationId}</strong><br />
                Type: <strong>{deviceType}</strong>
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  onClick={downloadQR}
                >
                  Download
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Print />}
                  onClick={printQR}
                >
                  Print
                </Button>
              </Box>

              <Alert severity="success" sx={{ mt: 2, textAlign: 'left' }}>
                <Typography variant="body2">
                  <strong>Instructions:</strong>
                  <ol>
                    <li>Print this QR code and attach to the Pensation device</li>
                    <li>Users can scan with any QR reader to access setup</li>
                    <li>The URL will guide them through account creation/linking</li>
                    <li>NFC tap will also redirect to the same setup page</li>
                  </ol>
                </Typography>
              </Alert>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default PensationQRGenerator;
