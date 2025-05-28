import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class CountryPhoneService {
  /**
   * Obtener lista de países soportados
   */
  async getCountries() {
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/countries`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw new Error('Failed to load countries');
    }
  }

  /**
   * Validar número de teléfono
   */
  async validatePhoneNumber(phoneNumber, countryCode) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/validate-phone`, {
        phoneNumber,
        country: countryCode
      });
      return response.data.data;
    } catch (error) {
      // Si el endpoint no existe (404/500), hacer validación local
      if (error.response && (error.response.status === 404 || error.response.status === 500)) {
        console.warn('Server validation not available, using local validation');
        return this.validatePhoneLocally(phoneNumber, countryCode);
      }
      
      // Si es un error de validación (400), lanzar el error
      if (error.response && error.response.data) {
        throw new Error(error.response.data.error);
      }
      throw new Error('Failed to validate phone number');
    }
  }

  /**
   * Validación local de teléfono (fallback)
   */
  validatePhoneLocally(phoneNumber, countryCode) {
    const patterns = {
      'US': /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/,
      'CA': /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/,
      'AR': /^\+54(11|[2-9]\d)[0-9]{8}$/,
      'ES': /^\+34[6-9]\d{8}$/,
      'GB': /^\+44[1-9]\d{8,9}$/,
      'BR': /^\+55[1-9]{2}9?\d{8}$/,
      'MX': /^\+52[1-9]\d{9}$/,
      'CO': /^\+57[1-8]\d{9}$/,
      'PE': /^\+51[1-9]\d{8}$/,
      'CL': /^\+56[2-9]\d{8}$/,
      'DE': /^\+49[1-9]\d{10,11}$/,
      'FR': /^\+33[1-9]\d{8}$/,
      'IT': /^\+39[0-9]{10}$/,
      'JP': /^\+81[1-9]\d{9}$/,
      'CN': /^\+86[1]\d{10}$/,
      'IN': /^\+91[6-9]\d{9}$/,
      'AU': /^\+61[2-478]\d{8}$/
    };

    const pattern = patterns[countryCode];
    if (!pattern) {
      throw new Error(`Country code ${countryCode} not supported for local validation`);
    }

    const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
    const isValid = pattern.test(cleanPhone);

    if (!isValid) {
      throw new Error(`Invalid phone number format for ${countryCode}`);
    }

    return {
      isValid: true,
      formattedNumber: cleanPhone
    };
  }

  /**
   * Formatear número de teléfono para display
   */
  formatPhoneForDisplay(phoneNumber, countryCode) {
    // Implementación básica de formato
    if (!phoneNumber || !countryCode) return phoneNumber;
    
    // Los códigos de país más comunes
    const formats = {
      'US': (num) => num.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '+1 ($1) $2-$3'),
      'CA': (num) => num.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '+1 ($1) $2-$3'),
      'AR': (num) => num.replace(/^\+54(\d{2})(\d{4})(\d{4})$/, '+54 $1 $2-$3'),
      'ES': (num) => num.replace(/^\+34(\d{3})(\d{3})(\d{3})$/, '+34 $1 $2 $3'),
      'GB': (num) => num.replace(/^\+44(\d{4})(\d{3})(\d{4})$/, '+44 $1 $2 $3'),
      'BR': (num) => num.replace(/^\+55(\d{2})(\d{5})(\d{4})$/, '+55 $1 $2-$3'),
      'MX': (num) => num.replace(/^\+52(\d{2})(\d{4})(\d{4})$/, '+52 $1 $2 $3'),
    };

    const formatter = formats[countryCode];
    return formatter ? formatter(phoneNumber) : phoneNumber;
  }

  /**
   * Obtener ejemplo de teléfono para un país
   */
  getPhoneExample(countryCode) {
    const examples = {
      'US': '+1 (415) 555-2345',
      'CA': '+1 (416) 555-1234', 
      'AR': '+54 11 2345-6789',
      'ES': '+34 612 345 678',
      'GB': '+44 1234 567890',
      'BR': '+55 11 98765-4321',
      'MX': '+52 55 1234 5678',
      'CO': '+57 300 123 4567',
      'PE': '+51 987 654 321',
      'CL': '+56 9 8765 4321',
      'DE': '+49 157 1234 5678',
      'FR': '+33 1 23 45 67 89',
      'IT': '+39 123 456 7890',
      'JP': '+81 90 1234 5678',
      'CN': '+86 138 1234 5678',
      'IN': '+91 98765 43210',
      'AU': '+61 412 345 678'
    };
    
    return examples[countryCode] || '+1 234 567 8900';
  }
}

export default new CountryPhoneService();
