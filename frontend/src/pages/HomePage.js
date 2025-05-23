import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Typography, Button, Grid, Paper } from '@mui/material';
import { Handshake, Event, People, Insights } from '@mui/icons-material';

const HomePage = () => {
  const features = [
    {
      icon: <Handshake />,
      title: 'Smart Networking',
      description: 'Connect instantly with Pensation smart pen technology'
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
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #84DCC6 0%, #95A3B3 100%)',
          minHeight: '80vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant="h1"
                sx={{
                  color: '#222222',
                  fontWeight: 900,
                  mb: 3,
                  fontSize: { xs: '2.5rem', md: '3.5rem' }
                }}
              >
                World Talents
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  color: '#4B4E6D',
                  mb: 3,
                  fontWeight: 300
                }}
              >
                Sinergia de talentos, innovación colectiva
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: '#222222',
                  mb: 4,
                  fontSize: '1.2rem',
                  fontStyle: 'italic'
                }}
              >
                "El mundo está lleno de talento. Lo único que necesitan es una forma más simple y efectiva de conectar entre ellos."
                <br />
                <span style={{ fontSize: '0.9rem', color: '#95A3B3' }}>- Elon Musk</span>
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  size="large"
                  sx={{
                    bgcolor: '#222222',
                    color: '#fff',
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      bgcolor: '#444444'
                    }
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
                    borderColor: '#222222',
                    color: '#222222',
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      borderColor: '#444444',
                      color: '#444444'
                    }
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
                  '& img': {
                    maxWidth: '100%',
                    height: 'auto'
                  }
                }}
              >
                {/* Placeholder for Pensation pen image */}
                <Box
                  sx={{
                    width: '400px',
                    height: '400px',
                    bgcolor: 'rgba(255,255,255,0.3)',
                    borderRadius: '50%',
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <Typography variant="h3" sx={{ color: '#222222' }}>
                    Pensation
                  </Typography>
                </Box>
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
            color: '#222222'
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
                    bgcolor: '#84DCC6',
                    color: '#222222',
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
          bgcolor: '#222222',
          color: '#fff',
          py: 8,
          textAlign: 'center'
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
              bgcolor: '#84DCC6',
              color: '#222222',
              px: 6,
              py: 2,
              fontSize: '1.2rem',
              '&:hover': {
                bgcolor: '#b5eadb'
              }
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
