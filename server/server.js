/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Main backend file for Little Leftovers. Sets up express, sessions,
 * and passport, adds the routes, and starts the server.
 */
import path from 'node:path';
import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool } from './db/pool.js';
import passport from './config/passport.js';
import healthRoutes from './routes/health-routes.js';
import recipeRoutes from './routes/recipe-routes.js';
import authRoutes from './routes/auth-routes.js';
import savedRecipeRoutes from './routes/saved-recipe-routes.js';
import { notFound, errorHandler } from './middleware/error-handlers.js';

if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET is not set. Add it to your .env file.');
  process.exit(1);
}

let app = express();
let PORT = process.env.PORT || 3000;
let isProduction = process.env.NODE_ENV === 'production';

// render sends requests through a proxy, so express needs to trust it
// for secure (https-only) cookies to work
if (isProduction) {
  app.set('trust proxy', 1);
}

// lets us read JSON sent in POST/PUT requests (req.body)
app.use(express.json());

// sessions are saved in the user_sessions table in postgres,
// so people stay logged in even when the server restarts
let PgSession = connectPgSimple(session);
app.use(session({
  store: new PgSession({ pool, tableName: 'user_sessions' }),
  secret: process.env.SESSION_SECRET,
  resave: false, // don't re-save sessions that didn't change
  saveUninitialized: false, // don't save empty sessions for visitors who aren't logging in
  cookie: {
    httpOnly: true, // javascript in the browser can't read the cookie
    sameSite: 'lax', // cookie isn't sent on requests started by other sites
    secure: isProduction, // https only once deployed
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  },
}));

// passport reads the session and puts the logged-in user in req.user
app.use(passport.initialize());
app.use(passport.session());

// routes
app.use('/auth', authRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/saved-recipes', savedRecipeRoutes);

// any /api url that didn't match above gets a 404
app.use('/api', notFound);

// in production, express also serves the built react app (client/dist)
// so the frontend and API are on the same url - no CORS needed
// in development, vite serves the frontend instead
if (isProduction) {
  let clientDist = path.join(import.meta.dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));

  // react router handles pages like /recipe-box, so send back index.html
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// error handler goes last
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Little Leftovers server listening on http://localhost:${PORT}`);
});
