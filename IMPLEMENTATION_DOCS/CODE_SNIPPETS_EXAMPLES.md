# Ejemplos de Código - Implementación NFC Redesign

## 🎯 Snippets Clave de la Implementación

### 1. Función Helper para Información de Marca Dinámica

```javascript
// Helper function to get brand/company info from device
const getBrandInfo = () => {
  // Default fallback
  const defaultBrand = {
    name: 'Autos del Sur',
    subtitle: 'Concesionario Oficial Ford',
    logo: '🚗'
  };

  // If we have pensation info with template or brand data, use it
  if (pensationInfo?.templateInfo?.brandName) {
    return {
      name: pensationInfo.templateInfo.brandName,
      subtitle: pensationInfo.templateInfo.brandSubtitle || '',
      logo: pensationInfo.templateInfo.brandLogo || '🏢'
    };
  }

  return defaultBrand;
};
```

### 2. Layout Responsivo con Fondo Negro (Caso 1)

```javascript
// CleanPensationSetupPage.js - Step 1 Design
<Box sx={{ 
  minHeight: '100vh',
  backgroundColor: '#000',
  color: 'white',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
  overflow: 'hidden'
}}>
  {/* Contenido principal centrado */}
  <Box sx={{ 
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    px: 3,
    textAlign: 'center'
  }}>
    {/* Logo de World Talents */}
    <Box sx={{ mb: 6 }}>
      <Box sx={{
        width: 80,
        height: 80,
        borderRadius: '50%',
        border: '3px solid #84DCC6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 3,
        mx: 'auto'
      }}>
        <Nfc sx={{ fontSize: 40, color: '#84DCC6' }} />
      </Box>
    </Box>
    
    {/* Mensaje principal */}
    <Typography 
      variant="h4" 
      sx={{ 
        fontWeight: 'bold',
        mb: 6,
        maxWidth: '400px',
        lineHeight: 1.2,
        fontSize: { xs: '1.8rem', md: '2.2rem' }
      }}
    >
      PRESÉNTATE EN EL MUNDO CON TU PERFIL DIGITAL
    </Typography>
  </Box>
</Box>
```

### 3. Pasos con Checkmarks (Caso 1)

```javascript
{/* Pasos con checkmarks */}
<Box sx={{ mb: 6, maxWidth: '350px' }}>
  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'flex-start' }}>
    <CheckCircle sx={{ color: '#84DCC6', mr: 2, fontSize: 28 }} />
    <Typography variant="body1" sx={{ fontWeight: 500 }}>
      Verificar Dispositivo
    </Typography>
  </Box>
  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'flex-start' }}>
    <CheckCircle sx={{ color: '#84DCC6', mr: 2, fontSize: 28 }} />
    <Typography variant="body1" sx={{ fontWeight: 500 }}>
      Elegir Acción
    </Typography>
  </Box>
  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'flex-start' }}>
    <CheckCircle sx={{ color: '#84DCC6', mr: 2, fontSize: 28 }} />
    <Typography variant="body1" sx={{ fontWeight: 500 }}>
      Completar Configuración
    </Typography>
  </Box>
</Box>
```

### 4. Botón Principal con Ícono de Google

```javascript
<Button
  variant="contained"
  size="large"
  onClick={handleCreateAccount}
  startIcon={
    <Box sx={{ 
      display: 'flex',
      alignItems: 'center',
      mr: 1
    }}>
      <Box sx={{
        width: 20,
        height: 20,
        borderRadius: '50%',
        background: 'linear-gradient(45deg, #4285f4, #34a853, #fbbc05, #ea4335)',
        mr: 1
      }} />
      G
    </Box>
  }
  sx={{
    backgroundColor: '#84DCC6',
    color: '#000',
    fontWeight: 'bold',
    py: 2,
    px: 6,
    borderRadius: '50px',
    fontSize: '1.1rem',
    '&:hover': {
      backgroundColor: '#6BC5A8'
    },
    mb: 2
  }}
>
  REGÍSTRATE CON GOOGLE
</Button>
```

### 5. Avatar de Perfil Grande (Casos 2 y 4)

```javascript
// PublicProfileCard.js - Profile Avatar
<Avatar 
  src={profileData?.profilePicture || user.profilePicture}
  sx={{ 
    width: 150, 
    height: 150, 
    mx: 'auto',
    border: '4px solid #84DCC6',
    bgcolor: '#84DCC6',
    fontSize: 60,
    fontWeight: 'bold',
    color: '#000'
  }}
>
  {!profileData?.profilePicture && !user.profilePicture && 
    user.name.split(' ').map(n => n[0]).join('')
  }
</Avatar>
```

### 6. Botones Condicionales Según Autenticación

```javascript
{/* Botones de acción */}
<Box sx={{ mb: 6 }}>
  {/* Botón principal verde - siempre visible */}
  <Button
    variant="contained"
    size="large"
    onClick={handleViewFullProfile}
    startIcon={<ConnectWithoutContact />}
    sx={{
      backgroundColor: '#84DCC6',
      color: '#000',
      fontWeight: 'bold',
      py: 2,
      px: 6,
      borderRadius: '50px',
      fontSize: '1.1rem',
      mb: 3,
      minWidth: '280px',
      '&:hover': {
        backgroundColor: '#6BC5A8'
      }
    }}
  >
    ver perfil completo
  </Button>

  {/* Botón secundario - solo para usuarios no autenticados */}
  {!isAuthenticated && (
    <Button
      variant="contained"
      size="large"
      onClick={() => navigate('/register?from=pensation')}
      startIcon={
        <Box sx={{ 
          display: 'flex',
          alignItems: 'center',
          mr: 1
        }}>
          <Box sx={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'linear-gradient(45deg, #4285f4, #34a853, #fbbc05, #ea4335)',
            mr: 1
          }} />
          <PersonAdd sx={{ fontSize: 20 }} />
        </Box>
      }
      sx={{
        backgroundColor: 'rgba(255,255,255,0.9)',
        color: '#000',
        fontWeight: 'bold',
        py: 2,
        px: 6,
        borderRadius: '50px',
        fontSize: '1rem',
        minWidth: '280px',
        '&:hover': {
          backgroundColor: '#fff'
        }
      }}
    >
      Regístrate para acceder al perfil
    </Button>
  )}
</Box>
```

### 7. Sección de Marca/Empresa Dinámica

```javascript
{/* Marca/empresa en la parte inferior */}
<Box sx={{ 
  pb: 4,
  px: 3,
  display: 'flex',
  justifyContent: 'center'
}}>
  <Box sx={{
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: '20px',
    p: 3,
    maxWidth: '300px',
    width: '100%',
    textAlign: 'center',
    border: '1px solid rgba(255,255,255,0.2)'
  }}>
    <Box sx={{
      width: '100%',
      height: '60px',
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderRadius: '15px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      mb: 2,
      overflow: 'hidden'
    }}>
      <Typography 
        sx={{ 
          color: '#000',
          fontStyle: 'italic',
          fontWeight: 'bold',
          fontSize: '1.2rem'
        }}
      >
        {getBrandInfo().name}
      </Typography>
    </Box>
    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
      {getBrandInfo().subtitle}
    </Typography>
    <Box sx={{
      mt: 2,
      height: '40px',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
        {getBrandInfo().logo} Imagen del vehículo
      </Typography>
    </Box>
  </Box>
</Box>
```

### 8. Container Condicional para Pantalla Completa

```javascript
// CleanPensationSetupPage.js - Dynamic Container
return (
  <Box sx={{ 
    minHeight: '100vh',
    ...(step === 1 && { p: 0, m: 0 })
  }}>
  <Container 
    maxWidth={step === 1 ? false : "md"} 
    sx={{ 
      ...(step === 1 ? { p: 0, maxWidth: 'none' } : { py: 4 })
    }}
  >
    {/* Content */}
  </Container>
  </Box>
);
```

## 🎨 Colores y Temas Utilizados

```javascript
// Color Palette
const colors = {
  primary: '#84DCC6',      // Verde principal (botones, bordes)
  primaryHover: '#6BC5A8', // Verde hover
  background: '#000',       // Fondo negro NFC
  white: '#fff',           // Texto y elementos blancos
  whiteTransparent: 'rgba(255,255,255,0.9)', // Botones secundarios
  borderTransparent: 'rgba(255,255,255,0.2)', // Bordes sutiles
};
```

## 📱 Responsive Breakpoints

```javascript
// Responsive Typography
sx={{
  fontSize: { 
    xs: '1.8rem',  // Mobile
    md: '2.2rem'   // Desktop
  }
}}

// Responsive Spacing  
sx={{
  px: { xs: 2, md: 4 },    // Padding horizontal
  py: { xs: 1, md: 2 },    // Padding vertical
}}
```

---

**Nota**: Todos estos snippets están implementados y funcionando en los archivos correspondientes. 
La implementación mantiene la compatibilidad total con el sistema existente.