/**
 * Phone Service - Manejo de validación y formato de teléfonos por país
 */

// Base de datos de países con códigos de teléfono y patrones de validación
const COUNTRIES = {
  'US': {
    name: 'United States',
    dialCode: '+1',
    format: '(###) ###-####',
    pattern: /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/,
    example: '+14155552345'
  },
  'CA': {
    name: 'Canada', 
    dialCode: '+1',
    format: '(###) ###-####',
    pattern: /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/,
    example: '+14165551234'
  },
  'GB': {
    name: 'United Kingdom',
    dialCode: '+44',
    format: '#### ### ####',
    pattern: /^\+44[1-9]\d{8,9}$/,
    example: '+441234567890'
  },
  'ES': {
    name: 'Spain',
    dialCode: '+34',
    format: '### ### ###',
    pattern: /^\+34[6-9]\d{8}$/,
    example: '+34612345678'
  },
  'AR': {
    name: 'Argentina',
    dialCode: '+54',
    format: '## ####-####',
    pattern: /^\+54(11|[2-9]\d)[0-9]{8}$/,
    example: '+541123456789'
  },
  'MX': {
    name: 'Mexico',
    dialCode: '+52',
    format: '## #### ####',
    pattern: /^\+52[1-9]\d{9}$/,
    example: '+525512345678'
  },
  'BR': {
    name: 'Brazil',
    dialCode: '+55',
    format: '## #####-####',
    pattern: /^\+55[1-9]{2}9?\d{8}$/,
    example: '+5511987654321'
  },
  'CO': {
    name: 'Colombia',
    dialCode: '+57',
    format: '### ### ####',
    pattern: /^\+57[1-8]\d{9}$/,
    example: '+573001234567'
  },
  'PE': {
    name: 'Peru',
    dialCode: '+51',
    format: '### ### ###',
    pattern: /^\+51[1-9]\d{8}$/,
    example: '+51987654321'
  },
  'CL': {
    name: 'Chile',
    dialCode: '+56',
    format: '# #### ####',
    pattern: /^\+56[2-9]\d{8}$/,
    example: '+56987654321'
  },
  'DE': {
    name: 'Germany',
    dialCode: '+49',
    format: '#### #######',
    pattern: /^\+49[1-9]\d{10,11}$/,
    example: '+4915712345678'
  },
  'FR': {
    name: 'France',
    dialCode: '+33',
    format: '## ## ## ## ##',
    pattern: /^\+33[1-9]\d{8}$/,
    example: '+33123456789'
  },
  'IT': {
    name: 'Italy',
    dialCode: '+39',
    format: '### ### ####',
    pattern: /^\+39[0-9]{10}$/,
    example: '+391234567890'
  },
  'JP': {
    name: 'Japan',
    dialCode: '+81',
    format: '##-####-####',
    pattern: /^\+81[1-9]\d{9}$/,
    example: '+8190123456789'
  },
  'CN': {
    name: 'China',
    dialCode: '+86',
    format: '### #### ####',
    pattern: /^\+86[1]\d{10}$/,
    example: '+8613812345678'
  },
  'IN': {
    name: 'India',
    dialCode: '+91',
    format: '##### #####',
    pattern: /^\+91[6-9]\d{9}$/,
    example: '+919876543210'
  },
  'AU': {
    name: 'Australia',
    dialCode: '+61',
    format: '### ### ###',
    pattern: /^\+61[2-478]\d{8}$/,
    example: '+61412345678'
  }
};

class PhoneService {
  /**
   * Obtener lista de todos los países
   */
  static getAllCountries() {
    return Object.entries(COUNTRIES).map(([code, data]) => ({
      code,
      name: data.name,
      dialCode: data.dialCode,
      format: data.format,
      example: data.example
    })).sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Obtener información de un país específico
   */
  static getCountryInfo(countryCode) {
    const country = COUNTRIES[countryCode?.toUpperCase()];
    if (!country) {
      throw new Error(`Unsupported country code: ${countryCode}`);
    }
    return {
      code: countryCode.toUpperCase(),
      ...country
    };
  }

  /**
   * Validar número de teléfono según el país
   */
  static validatePhoneNumber(phoneNumber, countryCode) {
    if (!phoneNumber || !countryCode) {
      return {
        isValid: false,
        error: 'Phone number and country code are required'
      };
    }

    try {
      const countryInfo = this.getCountryInfo(countryCode);
      const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
      
      if (!countryInfo.pattern.test(cleanPhone)) {
        return {
          isValid: false,
          error: `Invalid phone number format for ${countryInfo.name}. Expected format: ${countryInfo.example}`
        };
      }

      return {
        isValid: true,
        formattedNumber: cleanPhone,
        country: countryInfo
      };
    } catch (error) {
      return {
        isValid: false,
        error: error.message
      };
    }
  }

  /**
   * Formatear número de teléfono para display
   */
  static formatPhoneNumber(phoneNumber, countryCode) {
    try {
      const validation = this.validatePhoneNumber(phoneNumber, countryCode);
      if (!validation.isValid) {
        return phoneNumber; // Retornar sin formato si es inválido
      }

      const country = validation.country;
      const cleanNumber = phoneNumber.replace(/[\s\-\(\)]/g, '');
      const numberWithoutDialCode = cleanNumber.replace(country.dialCode, '');
      
      // Aplicar formato específico del país
      let formatted = country.dialCode + ' ';
      let formatPattern = country.format;
      let numberIndex = 0;

      for (let char of formatPattern) {
        if (char === '#' && numberIndex < numberWithoutDialCode.length) {
          formatted += numberWithoutDialCode[numberIndex];
          numberIndex++;
        } else if (char !== '#') {
          formatted += char;
        }
      }

      return formatted;
    } catch (error) {
      return phoneNumber;
    }
  }

  /**
   * Normalizar número de teléfono para almacenamiento en BD
   */
  static normalizePhoneNumber(phoneNumber, countryCode) {
    const validation = this.validatePhoneNumber(phoneNumber, countryCode);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }
    return validation.formattedNumber;
  }

  /**
   * Detectar país por código de área
   */
  static detectCountryByPhoneNumber(phoneNumber) {
    const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
    
    for (const [code, info] of Object.entries(COUNTRIES)) {
      if (cleanPhone.startsWith(info.dialCode)) {
        return {
          code,
          ...info
        };
      }
    }
    
    return null;
  }

  /**
   * Generar ejemplo de teléfono para un país
   */
  static getPhoneExample(countryCode) {
    try {
      const countryInfo = this.getCountryInfo(countryCode);
      return countryInfo.example;
    } catch (error) {
      return '+1234567890';
    }
  }
}

module.exports = PhoneService;
