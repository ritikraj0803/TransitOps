/**
 * Input validation utilities for backend controllers.
 * Keeps validation logic centralised and reusable across route handlers.
 */

/**
 * Checks if a given date string (YYYY-MM-DD) is in the past (expired).
 * @param {string} dateStr
 * @returns {boolean} true if expired
 */
const isDateExpired = (dateStr) => {
  if (!dateStr) return true;
  const today = new Date().toISOString().split('T')[0];
  return dateStr < today;
};

/**
 * Validates a registration number: alphanumeric + hyphens, 2-20 chars.
 * @param {string} regNum
 * @returns {boolean}
 */
const isValidRegistrationNumber = (regNum) => {
  if (!regNum || typeof regNum !== 'string') return false;
  const trimmed = regNum.trim();
  return /^[A-Za-z0-9\-]{2,20}$/.test(trimmed);
};

/**
 * Validates an email address format.
 * @param {string} email
 * @returns {boolean}
 */
const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

/**
 * Validates that a numeric value is positive.
 * @param {*} value
 * @returns {boolean}
 */
const isPositiveNumber = (value) => {
  const num = parseFloat(value);
  return !isNaN(num) && num > 0;
};

/**
 * Validates that a numeric value is non-negative (zero or positive).
 * @param {*} value
 * @returns {boolean}
 */
const isNonNegativeNumber = (value) => {
  const num = parseFloat(value);
  return !isNaN(num) && num >= 0;
};

/**
 * Validates that a value is one of the allowed enum values.
 * @param {*} value
 * @param {string[]} allowedValues
 * @returns {boolean}
 */
const isValidEnum = (value, allowedValues) => {
  return allowedValues.includes(value);
};

/**
 * Validates a date string is in YYYY-MM-DD format.
 * @param {string} dateStr
 * @returns {boolean}
 */
const isValidDateString = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return false;
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !isNaN(new Date(dateStr));
};

/**
 * Returns today's date string in YYYY-MM-DD format.
 * @returns {string}
 */
const getTodayString = () => new Date().toISOString().split('T')[0];

module.exports = {
  isDateExpired,
  isValidRegistrationNumber,
  isValidEmail,
  isPositiveNumber,
  isNonNegativeNumber,
  isValidEnum,
  isValidDateString,
  getTodayString,
};
