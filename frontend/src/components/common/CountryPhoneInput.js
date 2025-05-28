import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Autocomplete,
  InputAdornment,
  Typography,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import { Phone, Flag, CheckCircle, Error } from '@mui/icons-material';
import countryPhoneService from '../../services/countryPhoneService';

const CountryPhoneInput = ({
  phoneValue = '',
  countryValue = '',
  onPhoneChange,
  onCountryChange,
  onValidationChange,
  error,
  helperText,
  required = false,
  label = "Phone Number"
}) => {
  const [countries, setCountries] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [validating, setValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState(null);
  const [validationMessage, setValidationMessage] = useState('');
  const [localNumber, setLocalNumber] = useState(''); // Solo el número local

  // Cargar países al montar el componente
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const countriesData = await countryPhoneService.getCountries();
        setCountries(countriesData);
      } catch (error) {
        console.error('Error loading countries:', error);
      } finally {
        setLoadingCountries(false);
      }
    };

    loadCountries();
  }, []);

  // Extraer número local del phoneValue completo
  useEffect(() => {
    if (phoneValue && countryValue) {
      const selectedCountry = countries.find(c => c.code === countryValue);
      if (selectedCountry && phoneValue.startsWith(selectedCountry.dialCode)) {
        const local = phoneValue.replace(selectedCountry.dialCode, '');
        setLocalNumber(local);
      }
    } else if (!phoneValue) {
      setLocalNumber('');
    }
  }, [phoneValue, countryValue, countries]);

  // Validar teléfono cuando cambie el número local o país
  const validatePhone = async () => {
    if (!localNumber || !countryValue) {
      setValidationStatus(null);
      setValidationMessage('');
      onValidationChange?.(null);
      return;
    }

    const selectedCountry = countries.find(c => c.code === countryValue);
    if (!selectedCountry) return;

    const fullPhoneNumber = selectedCountry.dialCode + localNumber;

    setValidating(true);
    try {
      const result = await countryPhoneService.validatePhoneNumber(fullPhoneNumber, countryValue);
      setValidationStatus('valid');
      setValidationMessage('Valid phone number');
      onValidationChange?.(result);
    } catch (error) {
      console.warn('Phone validation error:', error.message);
      setValidationStatus('invalid');
      setValidationMessage(error.message);
      onValidationChange?.(null);
    } finally {
      setValidating(false);
    }
  };

  // Validar solo cuando se cambie de país (inmediatamente)
  // Nota: La validación principal ahora se hace en onBlur del input

  const selectedCountry = countries.find(c => c.code === countryValue);

  const handleLocalNumberChange = (value) => {
    // Solo números, espacios, guiones y paréntesis
    const cleanValue = value.replace(/[^\d\s\-\(\)]/g, '');
    setLocalNumber(cleanValue);
    
    // Limpiar estado de validación mientras el usuario escribe
    if (validationStatus) {
      setValidationStatus(null);
      setValidationMessage('');
    }
    
    // Construir el número completo para pasarlo al parent
    if (selectedCountry && cleanValue) {
      const fullNumber = selectedCountry.dialCode + cleanValue;
      onPhoneChange(fullNumber);
    } else {
      onPhoneChange('');
    }
  };

  const handlePhoneBlur = () => {
    // Validar solo cuando el usuario sale del input
    if (localNumber && countryValue) {
      validatePhone();
    }
  };

  const handleCountryChange = (newCountryCode) => {
    onCountryChange(newCountryCode);
    
    // Limpiar validación cuando se cambia de país
    setValidationStatus(null);
    setValidationMessage('');
    
    // Si hay un número local, reconstruir el número completo
    if (localNumber && newCountryCode) {
      const newCountry = countries.find(c => c.code === newCountryCode);
      if (newCountry) {
        const fullNumber = newCountry.dialCode + localNumber;
        onPhoneChange(fullNumber);
        
        // Validar con el nuevo país después de un pequeño delay
        setTimeout(() => {
          if (localNumber) {
            validatePhone();
          }
        }, 100);
      }
    }
  };

  const getValidationIcon = () => {
    if (validating) return <CircularProgress size={20} />;
    if (validationStatus === 'valid') return <CheckCircle color="success" />;
    if (validationStatus === 'invalid') return <Error color="error" />;
    return null;
  };

  const getValidationColor = () => {
    if (validationStatus === 'valid') return 'success';
    if (validationStatus === 'invalid') return 'error';
    return undefined;
  };

  // Obtener ejemplo de número local (sin código de país)
  const getLocalExample = () => {
    if (!selectedCountry) return '';
    
    const example = selectedCountry.example;
    if (example.startsWith(selectedCountry.dialCode)) {
      return example.replace(selectedCountry.dialCode, '').trim();
    }
    return example;
  };

  return (
    <Box>
      {/* Selector de país */}
      <Autocomplete
        options={countries}
        loading={loadingCountries}
        value={selectedCountry || null}
        onChange={(event, newValue) => {
          handleCountryChange(newValue ? newValue.code : '');
        }}
        getOptionLabel={(option) => `${option.name} (${option.dialCode})`}
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            <Flag sx={{ mr: 2, opacity: 0.6 }} />
            <Box>
              <Typography variant="body2">
                {option.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {option.dialCode} • Example: {option.example}
              </Typography>
            </Box>
          </Box>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Country"
            required={required && localNumber}
            error={!!error && !countryValue && localNumber}
            helperText={
              !countryValue && localNumber 
                ? "Country is required when phone number is provided"
                : "Select your country for phone validation"
            }
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="start">
                  <Flag />
                </InputAdornment>
              ),
            }}
          />
        )}
        sx={{ mb: 2 }}
      />

      {/* Campo de teléfono */}
      <TextField
        fullWidth
        label={label}
        value={localNumber}
        onChange={(e) => handleLocalNumberChange(e.target.value)}
        onBlur={handlePhoneBlur}
        error={!!error || validationStatus === 'invalid'}
        helperText={
          error || 
          validationMessage || 
          helperText || 
          (selectedCountry ? `Example: ${getLocalExample()}` : 'Select a country first')
        }
        color={getValidationColor()}
        disabled={!selectedCountry}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Phone />
              {selectedCountry && (
                <Chip 
                  label={selectedCountry.dialCode} 
                  size="small" 
                  variant="filled"
                  color="primary"
                  sx={{ ml: 1, mr: 1, fontWeight: 'bold' }}
                />
              )}
            </InputAdornment>
          ),
          endAdornment: localNumber && (
            <InputAdornment position="end">
              {getValidationIcon()}
            </InputAdornment>
          ),
        }}
        placeholder={selectedCountry ? getLocalExample() : "Select a country first"}
      />

      {/* Mensaje de validación */}
      {validationStatus && selectedCountry && localNumber && (
        <Alert 
          severity={validationStatus === 'valid' ? 'success' : 'error'} 
          sx={{ mt: 1 }}
          variant="outlined"
        >
          {validationStatus === 'valid' 
            ? `✅ Valid: ${selectedCountry.dialCode} ${localNumber}`
            : `❌ ${validationMessage}`
          }
        </Alert>
      )}
    </Box>
  );
};

export default CountryPhoneInput;
