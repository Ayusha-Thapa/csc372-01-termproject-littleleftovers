/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Middleware for routes that don't exist and for server errors.
 */

/**
 * Sends a 404 for api routes that don't exist.
 * @param {object} req - express request
 * @param {object} res - express response
 */
export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Catches errors from controllers (next(err) or a failed async function).
 * Express knows it's an error handler because it has 4 parameters.
 * @param {Error} err - the error that happened
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - next middleware (not used, but express needs it)
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(err);
  let status = err.status || 500;
  // don't send things like SQL errors to the browser
  let message = status === 500 ? 'Something went wrong on the server.' : err.message;
  res.status(status).json({ error: message });
}
