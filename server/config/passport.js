/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Passport setup for logging in with an email and password.
 */
import bcrypt from 'bcrypt';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { findUserByEmail, findUserById } from '../models/user-model.js';

/**
 * Checks an email and password when someone logs in.
 * Calls done(null, user) if they match, or done(null, false) if not.
 * @param {string} email - email from the login form
 * @param {string} password - password from the login form
 * @param {Function} done - tells passport the result
 */
passport.use(new LocalStrategy(
  // our form sends "email" instead of passport's default "username"
  { usernameField: 'email' },
  async (email, password, done) => {
    try {
      let user = await findUserByEmail(email.trim().toLowerCase());
      if (!user) {
        return done(null, false);
      }
      // bcrypt hashes the typed password the same way and compares
      let passwordMatches = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatches) {
        return done(null, false);
      }
      done(null, { id: user.id, email: user.email });
    } catch (err) {
      done(err);
    }
  }
));

/**
 * Saves only the user's id in the session.
 * @param {object} user - the logged-in user
 * @param {Function} done - gets the value to store
 */
passport.serializeUser((user, done) => {
  done(null, user.id);
});

/**
 * On each request, loads the user from the id in the session into req.user.
 * @param {number} id - user id from the session
 * @param {Function} done - gets the user, or false if they no longer exist
 */
passport.deserializeUser(async (id, done) => {
  try {
    let user = await findUserById(id);
    // false = user was deleted, so treat them as logged out
    done(null, user || false);
  } catch (err) {
    done(err);
  }
});

export default passport;
