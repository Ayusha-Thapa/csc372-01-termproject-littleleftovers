/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Model for the health check. Talks to the database.
 */
import { pool } from '../db/pool.js';

/**
 * Asks the database for the current time to check that it's connected.
 * @returns {Promise<Date>} the database's current time
 */
export async function getDatabaseTime() {
  let { rows } = await pool.query('SELECT NOW() AS now');
  return rows[0].now;
}
