/**
 * Formatting utility functions for the TransitOps frontend.
 * Centralises all date, currency, and number formatting
 * so pages stay consistent without inline format logic.
 */

/**
 * Format a currency value as a USD string.
 * @param {number} value
 * @param {number} [decimals=0]
 * @returns {string} e.g. "$1,234"
 */
export const formatCurrency = (value, decimals = 0) => {
  if (value === null || value === undefined) return '$0';
  return `$${Number(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

/**
 * Format a number with comma separators.
 * @param {number} value
 * @param {number} [decimals=0]
 * @returns {string} e.g. "12,345"
 */
export const formatNumber = (value, decimals = 0) => {
  if (value === null || value === undefined) return '0';
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Format a date string (ISO or YYYY-MM-DD) to a readable format.
 * @param {string} dateStr
 * @param {boolean} [includeTime=false]
 * @returns {string} e.g. "Jul 12, 2026" or "Jul 12, 2026 08:30"
 */
export const formatDate = (dateStr, includeTime = false) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date)) return dateStr;

  const datePart = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  if (!includeTime) return datePart;

  const timePart = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${datePart} ${timePart}`;
};

/**
 * Format a distance in km.
 * @param {number} km
 * @returns {string} e.g. "1,250 km"
 */
export const formatDistance = (km) => {
  if (km === null || km === undefined) return '—';
  return `${formatNumber(km)} km`;
};

/**
 * Format a weight in kg.
 * @param {number} kg
 * @returns {string} e.g. "5,000 kg"
 */
export const formatWeight = (kg) => {
  if (kg === null || kg === undefined) return '—';
  return `${formatNumber(kg)} kg`;
};

/**
 * Format fuel efficiency.
 * @param {number} kmPerLiter
 * @returns {string} e.g. "2.45 km/L"
 */
export const formatFuelEfficiency = (kmPerLiter) => {
  if (!kmPerLiter || kmPerLiter === 0) return '—';
  return `${Number(kmPerLiter).toFixed(2)} km/L`;
};

/**
 * Format a percentage ROI value with colour indicator.
 * @param {number} pct
 * @returns {{ text: string, isPositive: boolean }}
 */
export const formatROI = (pct) => {
  const isPositive = pct >= 0;
  const text = `${isPositive ? '+' : ''}${Number(pct).toFixed(2)}%`;
  return { text, isPositive };
};

/**
 * Checks whether a licence expiry date string has expired.
 * @param {string} expiryDate YYYY-MM-DD
 * @returns {boolean}
 */
export const isLicenceExpired = (expiryDate) => {
  if (!expiryDate) return true;
  const today = new Date().toISOString().split('T')[0];
  return expiryDate < today;
};

/**
 * Returns a human-readable label for a RBAC role key.
 * @param {string} role
 * @returns {string}
 */
export const getRoleLabel = (role) => {
  const labels = {
    fleet_manager:    'Fleet Manager',
    driver:           'Driver',
    safety_officer:   'Safety Officer',
    financial_analyst:'Financial Analyst',
  };
  return labels[role] || role;
};
