import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#84DCC6',
      light: '#b5eadb',
      dark: '#5da398',
      contrastText: '#222222',
    },
    secondary: {
      main: '#222222',
      light: '#4a4a4a',
      dark: '#000000',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
    text: {
      primary: '#222222',
      secondary: '#95A3B3',
    },
    accent: {
      main: '#4B4E6D',
      light: '#797c9b',
      dark: '#232542',
    },
    error: {
      main: '#f44336',
    },
    success: {
      main: '#4caf50',
    },
    warning: {
      main: '#ff9800',
    },
    info: {
      main: '#2196f3',
    },
  },
  typography: {
    fontFamily: '"Exo 2", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 900,
      fontSize: '2.5rem',
      color: '#222222',
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      color: '#222222',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
      color: '#222222',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      color: '#222222',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      color: '#222222',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      color: '#222222',
    },
    body1: {
      fontSize: '1rem',
      color: '#4B4E6D',
    },
    body2: {
      fontSize: '0.875rem',
      color: '#95A3B3',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 25,
          padding: '10px 20px',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(45deg, #84DCC6 30%, #b5eadb 90%)',
          '&:hover': {
            background: 'linear-gradient(45deg, #5da398 30%, #84DCC6 90%)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#84DCC6',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        },
      },
    },
  },
});

export default theme;
