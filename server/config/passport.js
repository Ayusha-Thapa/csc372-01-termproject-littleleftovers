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

// checks an email and password when someone logs in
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

// only the user's id gets saved in the session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// on each request, use the id from the session to load the user into req.user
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
