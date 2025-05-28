const { body, param, query, validationResult } = require('express-validator');
const PhoneService = require('../services/phoneService');

// Validation helper
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('❌ Validation errors:', errors.array());
    console.log('📊 Request body:', JSON.stringify(req.body, null, 2));
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg, // Send first error message
      errors: errors.array()
    });
  }
  next();
};

// Auth validations
exports.validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phoneNumber')
    .optional()
    .custom((value, { req }) => {
      if (value && value.trim() !== '') {
        const country = req.body.country;
        if (!country) {
          throw new Error('Country is required when phone number is provided');
        }
        
        try {
          const validation = PhoneService.validatePhoneNumber(value, country);
          if (!validation.isValid) {
            throw new Error(validation.error);
          }
        } catch (error) {
          throw new Error(error.message);
        }
      }
      return true;
    }),
  body('country')
    .optional()
    .custom((value, { req }) => {
      const phoneNumber = req.body.phoneNumber;
      if (phoneNumber && phoneNumber.trim() !== '' && (!value || value.trim() === '')) {
        throw new Error('Country is required when phone number is provided');
      }
      
      if (value && value.trim() !== '') {
        try {
          PhoneService.getCountryInfo(value);
        } catch (error) {
          throw new Error('Invalid country code. Please use ISO 2-letter codes (e.g., US, ES, AR)');
        }
      }
      return true;
    }),
  body('countryName')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Country name must be less than 100 characters'),
  validate
];

exports.validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validate
];

exports.validateForgotPassword = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  validate
];

exports.validateResetPassword = [
  param('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  validate
];

exports.validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number')
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage('New password must be different from current password'),
  validate
];

// Profile validations
exports.validateUpdateProfile = [
  body('bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio must be less than 500 characters'),
  body('title')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Title must be between 2 and 100 characters'),
  body('company')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Company must be between 2 and 100 characters'),
  body('website')
    .optional()
    .isURL()
    .withMessage('Please provide a valid URL'),
  body('linkedin')
    .optional()
    .custom((value) => {
      if (!value || value.trim() === '') return true;
      const linkedinRegex = /^(https?:\/\/)?(www\.)?linkedin\.com\/.*|^@?[\w\.-]+$/;
      return linkedinRegex.test(value);
    })
    .withMessage('Please provide a valid LinkedIn URL or username'),
  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array'),
  body('interests')
    .optional()
    .isArray()
    .withMessage('Interests must be an array'),
  validate
];

// Event validations
exports.validateCreateEvent = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Event title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Description must be less than 2000 characters'),
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .custom((value) => new Date(value) > new Date())
    .withMessage('Start date must be in the future'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => new Date(value) > new Date(req.body.startDate))
    .withMessage('End date must be after start date'),
  body('location')
    .optional()
    .isLength({ min: 5, max: 200 })
    .withMessage('Location must be between 5 and 200 characters'),
  body('isOnline')
    .isBoolean()
    .withMessage('isOnline must be a boolean'),
  body('onlineLink')
    .if(body('isOnline').equals('true'))
    .isURL()
    .withMessage('Online link must be a valid URL'),
  body('category')
    .isIn(['networking', 'workshop', 'conference', 'meetup', 'seminar', 'other'])
    .withMessage('Invalid event category'),
  body('maxAttendees')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max attendees must be a positive integer'),
  body('price')
    .optional()
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Price must be a valid decimal with max 2 decimal places'),
  validate
];

// Contact validations
exports.validateAddContact = [
  body('contactId')
    .isInt()
    .withMessage('Contact ID must be a valid integer')
    .custom((value, { req }) => value !== req.user.id)
    .withMessage('Cannot add yourself as a contact'),
  body('connectionType')
    .optional()
    .isIn(['personal', 'professional', 'both'])
    .withMessage('Invalid connection type'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters'),
  validate
];

// Pagination validation
exports.validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'name', '-name', 'date', '-date'])
    .withMessage('Invalid sort parameter'),
  validate
];

// Search validation
exports.validateSearch = [
  query('q')
    .trim()
    .notEmpty()
    .withMessage('Search query is required')
    .isLength({ min: 2 })
    .withMessage('Search query must be at least 2 characters'),
  validate
];

// Phone validation
exports.validatePhone = [
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required'),
  body('country')
    .notEmpty()
    .withMessage('Country is required')
    .custom((value) => {
      try {
        PhoneService.getCountryInfo(value);
        return true;
      } catch (error) {
        throw new Error('Invalid country code');
      }
    }),
  validate
];
