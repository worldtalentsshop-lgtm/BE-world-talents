import React from 'react';
import { 
  Box, 
  Button, 
  Container, 
  Paper, 
  Typography, 
  Alert,
  Divider
} from '@mui/material';
import { 
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  BugReport as BugIcon
} from '@mui/icons-material';

const DevDebugPage = () => {
  const clearAllStorage = () => {
    // Clear localStorage
    localStorage.clear();
    
    // Clear sessionStorage
    sessionStorage.clear();
    
    // Clear cookies (basic)
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });
    
    alert('✅ All storage cleared! Page will reload.');
    window.location.href = '/';
  };

  const clearAuthOnly = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('auth');
    localStorage.removeItem('pendingPensationId');
    localStorage.removeItem('pendingPensationType');
    
    alert('✅ Auth data cleared! Page will reload.');
    window.location.reload();
  };

  const showStorageInfo = () => {
    const storage = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      storage[key] = localStorage.getItem(key);
    }
    
    console.log('📦 Current localStorage:', storage);
    console.log('🔐 Current token:', localStorage.getItem('token'));
    
    alert('Storage info logged to console (F12)');
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <BugIcon sx={{ fontSize: 48, color: 'error.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            Debug Tools
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tools to fix authentication and storage issues
          </Typography>
        </Box>

        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>Bug detected:</strong> If you see "John Doe" when not logged in, 
            use these tools to clear corrupted data.
          </Typography>
        </Alert>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button
            variant="outlined"
            color="info"
            onClick={showStorageInfo}
            startIcon={<BugIcon />}
            fullWidth
          >
            Show Storage Info (Console)
          </Button>

          <Button
            variant="outlined"
            color="warning"
            onClick={clearAuthOnly}
            startIcon={<RefreshIcon />}
            fullWidth
          >
            Clear Auth Data Only
          </Button>

          <Divider sx={{ my: 1 }} />

          <Button
            variant="contained"
            color="error"
            onClick={clearAllStorage}
            startIcon={<DeleteIcon />}
            fullWidth
          >
            Clear ALL Storage & Reload
          </Button>
        </Box>

        <Alert severity="info" sx={{ mt: 3 }}>
          <Typography variant="body2">
            <strong>Recommended:</strong> Use "Clear Auth Data Only" first. 
            If issues persist, use "Clear ALL Storage".
          </Typography>
        </Alert>
      </Paper>
    </Container>
  );
};

export default DevDebugPage;