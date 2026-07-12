/**
 * Response Helper Utilities
 * Standardised response factory functions used in controllers.
 */

/**
 * Send a 200 OK response
 * @param {Response} res - Express response object
 * @param {*} data - Data payload
 * @param {string} [message] - Optional message
 */
const ok = (res, data, message) => {
  const body = message ? { message, data } : data;
  return res.status(200).json(body);
};

/**
 * Send a 201 Created response
 * @param {Response} res - Express response object
 * @param {*} data - Newly created resource
 * @param {string} [message] - Optional message
 */
const created = (res, data, message = 'Resource created successfully') => {
  return res.status(201).json({ message, data });
};

/**
 * Send a 400 Bad Request response
 * @param {Response} res - Express response object
 * @param {string} message - Error description
 */
const badRequest = (res, message) => {
  return res.status(400).json({ message });
};

/**
 * Send a 401 Unauthorized response
 * @param {Response} res - Express response object
 * @param {string} [message] - Error description
 */
const unauthorized = (res, message = 'Unauthorized') => {
  return res.status(401).json({ message });
};

/**
 * Send a 403 Forbidden response
 * @param {Response} res - Express response object
 * @param {string} [message] - Error description
 */
const forbidden = (res, message = 'Forbidden: insufficient permissions') => {
  return res.status(403).json({ message });
};

/**
 * Send a 404 Not Found response
 * @param {Response} res - Express response object
 * @param {string} [message] - Error description
 */
const notFound = (res, message = 'Resource not found') => {
  return res.status(404).json({ message });
};

/**
 * Send a 409 Conflict response (duplicate resource)
 * @param {Response} res - Express response object
 * @param {string} message - Conflict description
 */
const conflict = (res, message) => {
  return res.status(409).json({ message });
};

/**
 * Send a 500 Internal Server Error response
 * @param {Response} res - Express response object
 * @param {string} [message] - Error description
 */
const serverError = (res, message = 'Internal server error') => {
  return res.status(500).json({ message });
};

module.exports = {
  ok,
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  serverError,
};
