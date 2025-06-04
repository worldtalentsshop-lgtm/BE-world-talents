import React from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Chip, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Alert
} from '@mui/material';
import { 
  API_BASE_URL, 
  API_URL, 
  WEBSOCKET_URL, 
  API_ENDPOINTS, 
  IS_DEVELOPMENT,
  IS_PRODUCTION 
} from '../../config/globalApiConfig';

const ConfigViewer = () => {
  const envVars = {
    'REACT_APP_API_URL': process.env.REACT_APP_API_URL,
    'REACT_APP_API_BASE_URL': process.env.REACT_APP_API_BASE_URL,
    'REACT_APP_WEBSOCKET_URL': process.env.REACT_APP_WEBSOCKET_URL,
    'NODE_ENV': process.env.NODE_ENV
  };

  const currentConfig = {
    'API_BASE_URL': API_BASE_URL,
    'API_URL': API_URL,
    'WEBSOCKET_URL': WEBSOCKET_URL,
    'Environment': IS_DEVELOPMENT ? 'Development' : IS_PRODUCTION ? 'Production' : 'Unknown'
  };

  // Mostrar solo en desarrollo
  if (!IS_DEVELOPMENT) {
    return null;
  }

  return (
    <Box sx={{ position: 'fixed', bottom: 16, right: 16, zIndex: 9999, maxWidth: 600 }}>
      <Card sx={{ minWidth: 400 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="h6">
              🔧 Configuración de API
            </Typography>
            <Chip 
              label={IS_DEVELOPMENT ? 'DEV' : 'PROD'} 
              color={IS_DEVELOPMENT ? 'primary' : 'success'} 
              size="small" 
            />
          </Box>

          <Alert severity="info" sx={{ mb: 2 }}>
            Este panel solo se muestra en modo desarrollo
          </Alert>

          <Typography variant="subtitle2" gutterBottom>
            Variables de Entorno:
          </Typography>
          <TableContainer sx={{ mb: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Variable</TableCell>
                  <TableCell>Valor</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.entries(envVars).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {key}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {value || '(no definida)'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Typography variant="subtitle2" gutterBottom>
            Configuración Actual:
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Object.entries(currentConfig).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}>
                      {key}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
            Endpoints disponibles: {Object.keys(API_ENDPOINTS).length}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ConfigViewer;
