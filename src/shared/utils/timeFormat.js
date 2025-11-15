/**
 * Time Formatting Utilities
 * Converts between 24-hour and 12-hour time formats
 */

/**
 * Convert 24-hour time to 12-hour format with AM/PM
 * @param {string} time24 - Time in 24-hour format (HH:mm or HH:mm:ss)
 * @returns {string} Time in 12-hour format (h:mm AM/PM)
 */
export function format24To12Hour(time24) {
  if (!time24) return '';

  try {
    // Handle both HH:mm and HH:mm:ss formats
    const [hours24, minutes] = time24.split(':');
    const hour24 = parseInt(hours24, 10);
    const min = parseInt(minutes, 10);

    if (isNaN(hour24) || isNaN(min)) return time24;

    // Convert to 12-hour format
    const period = hour24 >= 12 ? 'PM' : 'AM';
    let hour12 = hour24 % 12;
    if (hour12 === 0) hour12 = 12; // 0 becomes 12

    // Format with leading zero for minutes
    const formattedMin = min.toString().padStart(2, '0');

    return `${hour12}:${formattedMin} ${period}`;
  } catch (error) {
    console.error('Error formatting time:', error);
    return time24;
  }
}

/**
 * Convert 12-hour time to 24-hour format
 * @param {string} time12 - Time in 12-hour format (h:mm AM/PM)
 * @returns {string} Time in 24-hour format (HH:mm)
 */
export function format12To24Hour(time12) {
  if (!time12) return '';

  try {
    // Extract time and period (AM/PM)
    const match = time12.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return time12;

    let hour = parseInt(match[1], 10);
    const minute = parseInt(match[2], 10);
    const period = match[3].toUpperCase();

    if (isNaN(hour) || isNaN(minute)) return time12;

    // Convert to 24-hour format
    if (period === 'PM' && hour !== 12) {
      hour += 12;
    } else if (period === 'AM' && hour === 12) {
      hour = 0;
    }

    // Format with leading zeros
    const formattedHour = hour.toString().padStart(2, '0');
    const formattedMin = minute.toString().padStart(2, '0');

    return `${formattedHour}:${formattedMin}`;
  } catch (error) {
    console.error('Error formatting time:', error);
    return time12;
  }
}

/**
 * Format a full date-time string to 12-hour format
 * @param {string} dateTimeString - ISO date-time string or timestamp
 * @returns {string} Formatted date-time with 12-hour time
 */
export function formatDateTime12Hour(dateTimeString) {
  if (!dateTimeString) return '';

  try {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return dateTimeString;

    // Get date parts
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    // Get time parts
    const hours24 = date.getHours();
    const minutes = date.getMinutes();

    // Convert to 12-hour format
    const period = hours24 >= 12 ? 'PM' : 'AM';
    let hours12 = hours24 % 12;
    if (hours12 === 0) hours12 = 12;

    const formattedMin = minutes.toString().padStart(2, '0');

    return `${month}/${day}/${year} ${hours12}:${formattedMin} ${period}`;
  } catch (error) {
    console.error('Error formatting date-time:', error);
    return dateTimeString;
  }
}

/**
 * Format time for display (converts 24-hour to 12-hour)
 * @param {string} time - Time in 24-hour format
 * @returns {string} Formatted time in 12-hour format
 */
export function formatTimeForDisplay(time) {
  return format24To12Hour(time);
}

/**
 * Format time for input (keeps 24-hour format for HTML input[type="time"])
 * @param {string} time - Time in any format
 * @returns {string} Time in 24-hour format (HH:mm)
 */
export function formatTimeForInput(time) {
  if (!time) return '';

  // If already in 24-hour format (HH:mm), return as is
  if (/^\d{2}:\d{2}$/.test(time)) {
    return time;
  }

  // If in 12-hour format, convert to 24-hour
  if (/\d+:\d+\s*(AM|PM)/i.test(time)) {
    return format12To24Hour(time);
  }

  return time;
}
