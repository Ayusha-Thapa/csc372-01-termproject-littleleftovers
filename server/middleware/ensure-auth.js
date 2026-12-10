/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Middleware that only lets logged-in users through.
 */

/**
 * Stops the request with a 401 if nobody is logged in.
 * (Like ensureAuth from class, but it sends JSON instead of redirecting,
 * since the React app is the one calling the API.)
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - goes on to the route if logged in
 */
export function ensureAuth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Please log in to use your recipe box.' });
  }
  next();
}
