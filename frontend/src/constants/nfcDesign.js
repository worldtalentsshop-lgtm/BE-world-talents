/**
 * Constantes de diseño para las pantallas NFC
 * Mantiene consistencia visual en todos los componentes relacionados con NFC
 */

// Colores principales del tema NFC
export const NFC_COLORS = {
  // Verde principal para botones y elementos destacados
  PRIMARY: '#84DCC6',
  
  // Verde más oscuro para hover states
  PRIMARY_HOVER: '#6BC5A8',
  
  // Fondo negro para pantallas NFC
  BACKGROUND: '#000',
  
  // Blanco para texto principal
  WHITE: '#fff',
  
  // Blanco semi-transparente para botones secundarios
  WHITE_SEMI: 'rgba(255,255,255,0.9)',
  
  // Bordes transparentes
  BORDER_TRANSPARENT: 'rgba(255,255,255,0.2)',
  
  // Fondo de elementos secundarios
  SECONDARY_BG: 'rgba(255,255,255,0.1)',
  
  // Texto secundario
  TEXT_SECONDARY: 'rgba(255,255,255,0.8)',
  
  // Texto terciario  
  TEXT_TERTIARY: 'rgba(255,255,255,0.6)',
};

// Estilos base para pantallas NFC
export const NFC_STYLES = {
  // Container principal de pantalla completa
  FULL_SCREEN_CONTAINER: {
    minHeight: '100vh',
    backgroundColor: NFC_COLORS.BACKGROUND,
    color: NFC_COLORS.WHITE,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden'
  },
  
  // Contenido principal centrado
  CENTERED_CONTENT: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    px: 3,
    textAlign: 'center'
  },
  
  // Botón principal verde
  PRIMARY_BUTTON: {
    backgroundColor: NFC_COLORS.PRIMARY,
    color: NFC_COLORS.BACKGROUND,
    fontWeight: 'bold',
    py: 2,
    px: 6,
    borderRadius: '50px',
    fontSize: '1.1rem',
    '&:hover': {
      backgroundColor: NFC_COLORS.PRIMARY_HOVER
    }
  },
  
  // Botón secundario blanco
  SECONDARY_BUTTON: {
    backgroundColor: NFC_COLORS.WHITE_SEMI,
    color: NFC_COLORS.BACKGROUND,
    fontWeight: 'bold',
    py: 2,
    px: 6,
    borderRadius: '50px',
    fontSize: '1rem',
    '&:hover': {
      backgroundColor: NFC_COLORS.WHITE
    }
  },
  
  // Avatar grande con borde verde
  LARGE_AVATAR: {
    width: 150,
    height: 150,
    border: `4px solid ${NFC_COLORS.PRIMARY}`,
    bgcolor: NFC_COLORS.PRIMARY,
    fontSize: 60,
    fontWeight: 'bold',
    color: NFC_COLORS.BACKGROUND
  }
};

// Información de marca por defecto
export const DEFAULT_BRAND_INFO = {
  name: 'Autos del Sur',
  subtitle: 'Concesionario Oficial Ford',
  logo: '🚗'
};