/**
 * Logging utility for the application
 * Provides environment-aware logging with different levels
 */

const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';

/**
 * Logger levels
 */
const LogLevel = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug',
};

/**
 * Log a message with the specified level
 */
function log(level, message, meta = {}) {
  // In production, only log errors and warnings
  if (isProduction && (level === LogLevel.INFO || level === LogLevel.DEBUG)) {
    return;
  }

  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...meta,
  };

  // In development, use console with colors
  if (isDevelopment) {
    const styles = {
      error: '\x1b[31m', // Red
      warn: '\x1b[33m',  // Yellow
      info: '\x1b[36m',  // Cyan
      debug: '\x1b[90m', // Gray
    };
    const reset = '\x1b[0m';
    const style = styles[level] || '';

    console.log(`${style}[${level.toUpperCase()}]${reset} ${message}`, meta);
    return;
  }

  // In production, log as JSON for log aggregation services
  if (isProduction) {
    console.log(JSON.stringify(logEntry));
    return;
  }

  // Default fallback
  console.log(logEntry);
}

/**
 * Logger object with convenience methods
 */
export const logger = {
  /**
   * Log an error message
   */
  error: (message, error = null) => {
    const meta = error ? {
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
    } : {};
    log(LogLevel.ERROR, message, meta);
  },

  /**
   * Log a warning message
   */
  warn: (message, meta = {}) => {
    log(LogLevel.WARN, message, meta);
  },

  /**
   * Log an info message
   */
  info: (message, meta = {}) => {
    log(LogLevel.INFO, message, meta);
  },

  /**
   * Log a debug message
   */
  debug: (message, meta = {}) => {
    log(LogLevel.DEBUG, message, meta);
  },
};

export default logger;
