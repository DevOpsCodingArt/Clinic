/**
 * Utility functions for handling and formatting error messages
 */

/**
 * Format error message to be user-friendly and concise
 * @param {Error|Object|string} error - The error object or message
 * @param {string} fallbackMessage - Fallback message if error is not parseable
 * @returns {string} - Formatted error message
 */
export function formatErrorMessage(error, fallbackMessage = 'An error occurred. Please try again.') {
  // If error is a string, return it directly (but truncated if needed)
  if (typeof error === 'string') {
    return truncateMessage(error);
  }

  // If error is null or undefined
  if (!error) {
    return fallbackMessage;
  }

  // Handle Supabase/PostgreSQL errors
  if (error.code) {
    return getReadablePostgresError(error);
  }

  // Handle standard Error objects
  if (error.message) {
    return truncateMessage(cleanErrorMessage(error.message));
  }

  // Handle error_description (some APIs use this)
  if (error.error_description) {
    return truncateMessage(cleanErrorMessage(error.error_description));
  }

  // If error is an object with details
  if (error.details) {
    return truncateMessage(cleanErrorMessage(error.details));
  }

  // Return fallback message
  return fallbackMessage;
}

/**
 * Clean error message from technical jargon
 * @param {string} message - Raw error message
 * @returns {string} - Cleaned message
 */
function cleanErrorMessage(message) {
  if (!message) return 'An error occurred';

  // Remove stack traces
  message = message.split('\n')[0];

  // Remove technical prefixes
  message = message
    .replace(/^Error:\s*/i, '')
    .replace(/^TypeError:\s*/i, '')
    .replace(/^ReferenceError:\s*/i, '')
    .replace(/^SyntaxError:\s*/i, '');

  // Make database errors more readable
  message = message
    .replace(/duplicate key value violates unique constraint/i, 'This record already exists')
    .replace(/foreign key constraint/i, 'Cannot delete: record is in use')
    .replace(/null value in column/i, 'Required field is missing')
    .replace(/invalid input syntax for type/i, 'Invalid data format');

  return message;
}

/**
 * Get readable error message for PostgreSQL errors
 * @param {Object} error - PostgreSQL error object
 * @returns {string} - User-friendly error message
 */
function getReadablePostgresError(error) {
  const errorMap = {
    '23505': 'This record already exists (duplicate entry)',
    '23503': 'Cannot delete: this record is in use elsewhere',
    '23502': 'Required field is missing',
    '22001': 'Text is too long for this field',
    '22007': 'Invalid date format',
    '22P02': 'Invalid number format',
    '42P01': 'Database table not found',
    '42703': 'Column not found',
    '08006': 'Database connection lost',
    '08001': 'Unable to connect to database',
    '28P01': 'Invalid username or password',
    '42501': 'Permission denied'
  };

  const message = errorMap[error.code];
  if (message) {
    return message;
  }

  // If we have a hint, use it
  if (error.hint) {
    return truncateMessage(error.hint);
  }

  // Return generic error with error code for debugging
  return `Database error (${error.code}). Please try again.`;
}

/**
 * Truncate long messages
 * @param {string} message - Message to truncate
 * @param {number} maxLength - Maximum length (default: 150)
 * @returns {string} - Truncated message
 */
function truncateMessage(message, maxLength = 150) {
  if (!message) return '';

  if (message.length <= maxLength) {
    return message;
  }

  return message.substring(0, maxLength) + '...';
}

/**
 * Log error to console with context
 * @param {string} context - Context of the error (e.g., 'Patient Update')
 * @param {Error|Object} error - The error object
 */
export function logError(context, error) {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[${context}]`, error);
  }
}

/**
 * Get success message for common operations
 * @param {string} entity - Entity name (e.g., 'Patient', 'Doctor')
 * @param {string} action - Action performed (e.g., 'created', 'updated', 'deleted')
 * @returns {string} - Success message
 */
export function getSuccessMessage(entity, action) {
  const messages = {
    created: `${entity} added successfully`,
    updated: `${entity} updated successfully`,
    deleted: `${entity} deleted successfully`,
    saved: `${entity} saved successfully`,
    restored: `${entity} restored successfully`,
    exported: `${entity} exported successfully`,
    imported: `${entity} imported successfully`
  };

  return messages[action] || `${entity} ${action} successfully`;
}
