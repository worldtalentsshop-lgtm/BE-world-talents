import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Typography, Button, Grid, Paper, useTheme } from '@mui/material';
import { Handshake, Event, People, Insights } from '@mui/icons-material';
import PublicThemeToggle from '../components/common/PublicThemeToggle';
import WorldTalentsLogo from '../components/common/WorldTalentsLogo';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const HomePage = () => {
  const theme = useTheme();
  const { toggleTheme, isDark } = useAppTheme();
  
  // Dynamic styling based on theme
  const getHeroBackground = () => {
    if (theme.palette.mode === 'dark') {
      return {
        background: `linear-gradient(135deg, 
          ${theme.palette.background.default} 0%, 
          ${theme.palette.background.paper} 50%, 
          ${theme.palette.primary.dark}30 100%)`,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle at top right, 
            ${theme.palette.primary.main}20 0%, 
            transparent 60%),
            radial-gradient(circle at bottom left, 
            ${theme.palette.primary.main}15 0%, 
            transparent 60%)`,
          zIndex: -1
        }
      };
    } else {
      return {
        background: `linear-gradient(135deg, 
          ${theme.palette.primary.main} 0%, 
          ${theme.palette.primary.light} 50%, 
          ${theme.palette.background.default} 100%)`
      };
    }
  };

  const features = [
    {
      icon: <Handshake />,
      title: 'Smart Networking',
      description: 'Connect instantly with revolutionary NFC technology'
    },
    {
      icon: <Event />,
      title: 'Event Management',
      description: 'Create and join networking events in your area'
    },
    {
      icon: <People />,
      title: 'Professional Network',
      description: 'Build meaningful connections with talented professionals'
    },
    {
      icon: <Insights />,
      title: 'Analytics',
      description: 'Track your networking performance and growth'
    }
  ];

  return (
    <Box>
      <PublicThemeToggle 
        onToggle={toggleTheme}
        isDark={isDark}
        position="fixed"
      />
      {/* Hero Section */}
      <Box
        sx={{
          minHeight: '80vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          ...getHeroBackground()
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              {/* Logo and Brand Section */}
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                mb: 3,
                flexDirection: { xs: 'column', sm: 'row' },
                textAlign: { xs: 'center', sm: 'left' }
              }}>

                <Typography
                  variant="h1"
                  sx={{
                    color: theme.palette.text.primary,
                    fontWeight: 900,
                    fontSize: { xs: '2rem', sm: '2.5rem', md: '3.5rem' }
                  }}
                >
                  World Talents
                </Typography>
              </Box>
              <Typography
                variant="h5"
                sx={{
                  color: theme.palette.text.secondary,
                  mb: 3,
                  fontWeight: 300,
                  textAlign: { xs: 'center', md: 'left' }
                }}
              >
                Sinergia de talentos, innovación colectiva
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: theme.palette.text.primary,
                  mb: 4,
                  fontSize: '1.2rem',
                  fontStyle: 'italic'
                }}
              >
                "El mundo está lleno de talento. Lo único que necesitan es una forma más simple y efectiva de conectar entre ellos."
                <br />
                <span style={{ fontSize: '0.9rem', color: theme.palette.text.secondary }}>- Elon Musk</span>
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                  }}
                >
                  Get Started
                </Button>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                  }}
                >
                  Sign In
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: 'relative',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '400px'
                }}
              >
                {/* Logo principal destacado */}
                <Box
                  sx={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 4,
                    borderRadius: '50%',
                    bgcolor: theme.palette.mode === 'dark' 
                      ? `${theme.palette.primary.main}15` 
                      : 'rgba(255,255,255,0.8)',
                    border: theme.palette.mode === 'dark' 
                      ? `3px solid ${theme.palette.primary.main}40` 
                      : `3px solid ${theme.palette.primary.main}60`,
                    boxShadow: theme.palette.mode === 'dark' 
                      ? `0 0 40px ${theme.palette.primary.main}30, 0 0 80px ${theme.palette.primary.main}20` 
                      : `0 10px 30px rgba(132, 220, 198, 0.3)`,
                    backdropFilter: 'blur(10px)',
                    animation: 'logoFloat 6s ease-in-out infinite',
                    '@keyframes logoFloat': {
                      '0%, 100%': { transform: 'translateY(0px)' },
                      '50%': { transform: 'translateY(-10px)' }
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: '-10px',
                      left: '-10px',
                      right: '-10px',
                      bottom: '-10px',
                      borderRadius: '50%',
                      background: theme.palette.mode === 'dark'
                        ? `conic-gradient(from 0deg, ${theme.palette.primary.main}20, transparent, ${theme.palette.primary.main}20)`
                        : `conic-gradient(from 0deg, ${theme.palette.primary.main}30, transparent, ${theme.palette.primary.main}30)`,
                      animation: 'logoRotate 20s linear infinite',
                      zIndex: -1
                    },
                    '@keyframes logoRotate': {
                      '0%': { transform: 'rotate(0deg)' },
                      '100%': { transform: 'rotate(360deg)' }
                    }
                  }}
                >
                  <WorldTalentsLogo 
                    size="xlarge"
                    showGlow={false} // Los efectos ya están en el contenedor
                    style={{
                      maxWidth: '200px',
                      maxHeight: '200px',
                      filter: theme.palette.mode === 'dark' 
                        ? 'brightness(1.1) contrast(1.1)' 
                        : 'brightness(1.0) contrast(1.0)',
                    }}
                  />
                </Box>
                
                {/* Partículas decorativas */}
                {theme.palette.mode === 'dark' && (
                  <>
                    {[...Array(8)].map((_, i) => (
                      <Box
                        key={i}
                        sx={{
                          position: 'absolute',
                          width: '4px',
                          height: '4px',
                          bgcolor: theme.palette.primary.main,
                          borderRadius: '50%',
                          opacity: 0.6,
                          animation: `particle${i} ${4 + i}s linear infinite`,
                          [`@keyframes particle${i}`]: {
                            '0%': { 
                              transform: `rotate(${i * 45}deg) translateX(150px) scale(0)`,
                              opacity: 0
                            },
                            '50%': { 
                              opacity: 1,
                              transform: `rotate(${i * 45}deg) translateX(200px) scale(1)`
                            },
                            '100%': { 
                              transform: `rotate(${i * 45}deg) translateX(250px) scale(0)`,
                              opacity: 0
                            }
                          }
                        }}
                      />
                    ))}
                  </>
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h2"
          align="center"
          sx={{
            mb: 6,
            fontWeight: 700,
            color: theme.palette.text.primary
          }}
        >
          Why Choose World Talents?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: '100%',
                  textAlign: 'center',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
                  }
                }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    p: 2,
                    borderRadius: '50%',
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    mb: 2
                  }}
                >
                  {React.cloneElement(feature.icon, { fontSize: 'large' })}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: theme.palette.mode === 'dark' 
            ? theme.palette.background.paper 
            : theme.palette.secondary.main,
          color: theme.palette.mode === 'dark' 
            ? theme.palette.text.primary 
            : theme.palette.secondary.contrastText,
          py: 8,
          textAlign: 'center',
          borderTop: theme.palette.mode === 'dark' 
            ? `1px solid ${theme.palette.primary.main}30` 
            : 'none'
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" gutterBottom>
            Ready to expand your network?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Join thousands of professionals using World Talents to connect and grow
          </Typography>
          <Button
            component={Link}
            to="/register"
            variant="contained"
            size="large"
            sx={{
              px: 6,
              py: 2,
              fontSize: '1.2rem',
            }}
          >
            Start Your Journey
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
