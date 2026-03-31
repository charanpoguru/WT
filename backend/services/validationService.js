/**
 * Validation Service
 * Provides reusable validation functions for API inputs
 */

/**
 * Validation error class
 */
class ValidationError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * Validate string field
 */
function validateString(value, fieldName, minLength = 1, maxLength = 255) {
  if (value === null || value === undefined) {
    throw new ValidationError(`${fieldName} is required`, fieldName);
  }

  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string`, fieldName);
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    throw new ValidationError(`${fieldName} cannot be empty`, fieldName);
  }

  if (trimmed.length < minLength) {
    throw new ValidationError(
      `${fieldName} must be at least ${minLength} characters`,
      fieldName
    );
  }

  if (trimmed.length > maxLength) {
    throw new ValidationError(
      `${fieldName} must be at most ${maxLength} characters`,
      fieldName
    );
  }

  return trimmed;
}

/**
 * Validate email
 */
function validateEmail(email, fieldName = 'Email') {
  const trimmed = validateString(email, fieldName, 5, 255);
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    throw new ValidationError(`${fieldName} is not valid`, fieldName);
  }

  return trimmed.toLowerCase();
}

/**
 * Validate password
 */
function validatePassword(password, fieldName = 'Password') {
  const trimmed = validateString(password, fieldName, 8, 128);

  if (!/[A-Z]/.test(trimmed)) {
    throw new ValidationError(
      `${fieldName} must contain at least one uppercase letter`,
      fieldName
    );
  }

  if (!/[a-z]/.test(trimmed)) {
    throw new ValidationError(
      `${fieldName} must contain at least one lowercase letter`,
      fieldName
    );
  }

  if (!/[0-9]/.test(trimmed)) {
    throw new ValidationError(
      `${fieldName} must contain at least one number`,
      fieldName
    );
  }

  return trimmed;
}

/**
 * Validate ID (alphanumeric)
 */
function validateId(id, fieldName = 'ID') {
  const trimmed = validateString(id, fieldName, 1, 50);

  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    throw new ValidationError(
      `${fieldName} can only contain letters, numbers, underscores, and hyphens`,
      fieldName
    );
  }

  return trimmed;
}

/**
 * Validate number
 */
function validateNumber(value, fieldName, min = null, max = null) {
  if (value === null || value === undefined) {
    throw new ValidationError(`${fieldName} is required`, fieldName);
  }

  const num = Number(value);

  if (isNaN(num)) {
    throw new ValidationError(`${fieldName} must be a number`, fieldName);
  }

  if (min !== null && num < min) {
    throw new ValidationError(
      `${fieldName} must be at least ${min}`,
      fieldName
    );
  }

  if (max !== null && num > max) {
    throw new ValidationError(
      `${fieldName} must be at most ${max}`,
      fieldName
    );
  }

  return num;
}

/**
 * Validate enum (one of predefined values)
 */
function validateEnum(value, fieldName, allowedValues) {
  if (!allowedValues.includes(value)) {
    throw new ValidationError(
      `${fieldName} must be one of: ${allowedValues.join(', ')}`,
      fieldName
    );
  }

  return value;
}

/**
 * Validate object
 */
function validateObject(obj, fieldName = 'Object') {
  if (!obj || typeof obj !== 'object') {
    throw new ValidationError(`${fieldName} must be a valid object`, fieldName);
  }

  return obj;
}

/**
 * Validate array
 */
function validateArray(arr, fieldName = 'Array', minLength = 0) {
  if (!Array.isArray(arr)) {
    throw new ValidationError(`${fieldName} must be an array`, fieldName);
  }

  if (arr.length < minLength) {
    throw new ValidationError(
      `${fieldName} must contain at least ${minLength} items`,
      fieldName
    );
  }

  return arr;
}

/**
 * Validate required field
 */
function validateRequired(value, fieldName) {
  if (value === null || value === undefined || value === '') {
    throw new ValidationError(`${fieldName} is required`, fieldName);
  }

  return value;
}

/**
 * Validate optional string
 */
function validateOptionalString(value, fieldName, maxLength = 1000) {
  if (!value) {
    return null;
  }

  return validateString(value, fieldName, 0, maxLength);
}

/**
 * Validate date
 */
function validateDate(dateString, fieldName = 'Date') {
  const trimmed = validateString(dateString, fieldName);
  const date = new Date(trimmed);

  if (isNaN(date.getTime())) {
    throw new ValidationError(`${fieldName} is not a valid date`, fieldName);
  }

  return date;
}

/**
 * Validate request body
 */
function validateRequestBody(body, requiredFields = []) {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Request body must be a valid JSON object');
  }

  requiredFields.forEach(field => {
    if (!(field in body)) {
      throw new ValidationError(`${field} is required`, field);
    }
  });

  return body;
}

/**
 * Create a validator function
 */
function createValidator(schema) {
  return (data) => {
    const errors = [];
    const validated = {};

    Object.entries(schema).forEach(([field, rules]) => {
      try {
        let value = data[field];

        if (rules.required && !value) {
          throw new ValidationError(`${field} is required`, field);
        }

        if (!value && !rules.required) {
          validated[field] = rules.default || null;
          return;
        }

        if (rules.type === 'string') {
          value = validateString(
            value,
            field,
            rules.minLength,
            rules.maxLength
          );
        } else if (rules.type === 'email') {
          value = validateEmail(value, field);
        } else if (rules.type === 'password') {
          value = validatePassword(value, field);
        } else if (rules.type === 'id') {
          value = validateId(value, field);
        } else if (rules.type === 'number') {
          value = validateNumber(value, field, rules.min, rules.max);
        } else if (rules.type === 'enum') {
          value = validateEnum(value, field, rules.values);
        } else if (rules.type === 'array') {
          value = validateArray(value, field, rules.minLength);
        } else if (rules.type === 'object') {
          value = validateObject(value, field);
        }

        if (rules.custom) {
          value = rules.custom(value);
        }

        validated[field] = value;
      } catch (err) {
        if (err instanceof ValidationError) {
          errors.push({
            field: err.field || field,
            message: err.message
          });
        } else {
          errors.push({
            field,
            message: err.message
          });
        }
      }
    });

    if (errors.length > 0) {
      const error = new ValidationError('Validation failed');
      error.errors = errors;
      throw error;
    }

    return validated;
  };
}

module.exports = {
  ValidationError,
  validateString,
  validateEmail,
  validatePassword,
  validateId,
  validateNumber,
  validateEnum,
  validateObject,
  validateArray,
  validateRequired,
  validateOptionalString,
  validateDate,
  validateRequestBody,
  createValidator
};
