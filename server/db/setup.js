/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Runs a SQL file on the neon database.
 * By default it runs schema.sql to create the tables.
 * Run with: npm run db:setup  (or npm run db:migrate for the migration file)
 */
import { readFile } from 'node:fs/promises';
import { pool } from './pool.js';

// a different SQL file can be passed in, like the migration file
let sqlFile = process.argv[2] || new URL('./schema.sql', import.meta.url);

try {
  let sql = await readFile(sqlFile, 'utf8');
  await pool.query(sql);

  // check that the tables exist now
  let { rows } = await pool.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name IN ('users', 'saved_recipes', 'user_sessions')
     ORDER BY table_name`
  );
  console.log('Tables ready:', rows.map((row) => row.table_name).join(', '));
} catch (err) {
  console.error('Database setup failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
