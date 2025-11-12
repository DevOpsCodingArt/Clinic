import validator from 'validator';
import DOMPurify from 'isomorphic-dompurify';

export const validate = {
  /**
   * Sanitize HTML content to prevent XSS
   * Works on both client and server using isomorphic-dompurify
   */
  sanitizeHtml: (html) => {
    if (!html) return '';

    // isomorphic-dompurify works on both client and server
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  },

  /**
   * Sanitize text input (strip HTML, trim whitespace)
   */
  sanitizeText: (text) => {
    if (!text) return '';
    return validator.trim(validator.stripLow(String(text)));
  },

  /**
   * Validate email address
   */
  isValidEmail: (email) => {
    if (!email) return false;
    return validator.isEmail(email);
  },

  /**
   * Validate phone number (Pakistani format)
   */
  isValidPhone: (phone) => {
    if (!phone) return false;
    // Accept various Pakistani phone formats
    const phoneRegex = /^(\+92|92|0)?[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/[\s-]/g, ''));
  },

  /**
   * Validate CNIC (Pakistani National ID)
   */
  isValidCNIC: (cnic) => {
    if (!cnic) return false;
    const cnicRegex = /^[0-9]{5}-[0-9]{7}-[0-9]$/;
    return cnicRegex.test(cnic);
  },

  /**
   * Validate password strength
   */
  isStrongPassword: (password) => {
    if (!password) return { valid: false, message: 'Password is required' };

    if (password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters long' };
    }

    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }

    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }

    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one number' };
    }

    return { valid: true, message: 'Password is strong' };
  },

  /**
   * Validate MR number format
   */
  isValidMRNumber: (mrNumber) => {
    if (!mrNumber) return false;
    // Format: MR-YYYY-XXXX
    const mrRegex = /^MR-\d{4}-\d{4}$/;
    return mrRegex.test(mrNumber);
  },

  /**
   * Validate numeric input
   */
  isValidNumber: (value, min = null, max = null) => {
    if (!value && value !== 0) return false;

    const num = Number(value);
    if (isNaN(num)) return false;

    if (min !== null && num < min) return false;
    if (max !== null && num > max) return false;

    return true;
  },

  /**
   * Validate date
   */
  isValidDate: (date) => {
    if (!date) return false;
    return validator.isISO8601(String(date));
  },

  /**
   * Sanitize object (recursively sanitize all string values)
   */
  sanitizeObject: (obj) => {
    if (!obj || typeof obj !== 'object') return obj;

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = validate.sanitizeText(value);
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = validate.sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  },

  /**
   * Validate patient data
   */
  validatePatient: (data) => {
    const errors = {};

    if (!data.name || data.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!data.phone) {
      errors.phone = 'Phone number is required';
    } else if (!validate.isValidPhone(data.phone)) {
      errors.phone = 'Invalid phone number format';
    }

    if (data.email && !validate.isValidEmail(data.email)) {
      errors.email = 'Invalid email address';
    }

    if (data.cnic && !validate.isValidCNIC(data.cnic)) {
      errors.cnic = 'Invalid CNIC format (should be: 12345-1234567-1)';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validate appointment data
   */
  validateAppointment: (data) => {
    const errors = {};

    if (!data.patient_id) {
      errors.patient_id = 'Patient is required';
    }

    if (!data.doctor_id) {
      errors.doctor_id = 'Doctor is required';
    }

    if (!data.appointment_date) {
      errors.appointment_date = 'Appointment date is required';
    } else if (!validate.isValidDate(data.appointment_date)) {
      errors.appointment_date = 'Invalid date format';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validate invoice data
   */
  validateInvoice: (data) => {
    const errors = {};

    if (!data.patient_id) {
      errors.patient_id = 'Patient is required';
    }

    if (!data.total || !validate.isValidNumber(data.total, 0)) {
      errors.total = 'Total must be a positive number';
    }

    if (data.discount && !validate.isValidNumber(data.discount, 0)) {
      errors.discount = 'Discount must be a positive number';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};

export default validate;
