/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Connection to the neon postgres database.
 * Models import this and use pool.query(sql, params).
 */
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.warn('Warning: DATABASE_URL is not set. Add it to your .env file.');
}

export let pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// neon closes idle connections when the database sleeps
// without this, that would crash the server
pool.on('error', (err) => {
  console.error('Idle database connection error:', err.message);
});
