/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Controller for signing up, logging in, checking who's logged in, and logging out.
 */
import bcrypt from 'bcrypt';
import passport from '../config/passport.js';
import { createUser, findUserByEmail } from '../models/user-model.js';

// how much work bcrypt does per hash - higher is slower to crack
let SALT_ROUNDS = 12;

/**
 * Checks the signup form and returns a message if something's wrong.
 * @param {string} email - email from the form (lowercase)
 * @param {string} password - password from the form
 * @returns {string|null} an error message, or null if it looks fine
 */
function checkSignupInput(email, password) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return 'Please enter a valid email address.';
  }
  if (password === '') {
    return 'Please enter a password.';
  }
  // bcrypt only uses the first 72 bytes, so don't allow longer passwords
  if (Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password is too long.';
  }
  return null;
}

/**
 * Picks the user info that's safe to send to the browser.
 * @param {object} user - user from the database
 * @returns {object} { id, email }
 */
function publicUser(user) {
  return { id: user.id, email: user.email };
}

/**
 * POST /auth/signup - makes a new account and logs the user in.
 * Body: { email, password }
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function signup(req, res, next) {
  try {
    let email = String(req.body?.email || '').trim().toLowerCase();
    let password = String(req.body?.password || '');

    let problem = checkSignupInput(email, password);
    if (problem) {
      return res.status(400).json({ error: problem });
    }

    if (await findUserByEmail(email)) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }

    let passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    let user = await createUser(email, passwordHash);

    // log them in right away so they don't have to log in again
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }
      res.status(201).json({ user: publicUser(user) });
    });
  } catch (err) {
    // two signups with the same email at the same time
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }
    next(err);
  }
}

/**
 * POST /auth/login - logs in with an email and password.
 * Body: { email, password }
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export function login(req, res, next) {
  if (!req.body?.email || !req.body?.password) {
    return res.status(400).json({ error: 'Please enter your email and password.' });
  }

  /**
   * Runs after passport checks the email and password.
   * @param {Error|null} err - a server error, if one happened
   * @param {object|false} user - the matching user, or false
   */
  passport.authenticate('local', (err, user) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      // same message for a wrong email or a wrong password,
      // so nobody can use this to check which emails have accounts
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    req.login(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }
      res.json({ user: publicUser(user) });
    });
  })(req, res, next);
}

/**
 * GET /auth/me - tells the frontend who is logged in.
 * Sends { user: null } when nobody is logged in.
 * @param {object} req - express request
 * @param {object} res - express response
 */
export function getCurrentUser(req, res) {
  res.json({ user: req.user ? publicUser(req.user) : null });
}

/**
 * POST /auth/logout - logs the user out and deletes their session.
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export function logout(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    // remove the session row from the database and the cookie from the browser
    req.session.destroy((destroyErr) => {
      if (destroyErr) {
        return next(destroyErr);
      }
      res.clearCookie('connect.sid');
      res.status(204).end();
    });
  });
}
