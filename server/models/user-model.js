/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Model for users. Adds and looks up accounts in the users table.
 */
import { pool } from '../db/pool.js';

/**
 * Adds a new user.
 * @param {string} email - the user's email (already lowercase)
 * @param {string} passwordHash - bcrypt hash of their password
 * @returns {Promise<object>} the new user (without the password hash)
 */
export async function createUser(email, passwordHash) {
  let { rows } = await pool.query(
    'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
    [email, passwordHash]
  );
  return rows[0];
}

/**
 * Finds a user by email. Includes the password hash so login can check it.
 * @param {string} email - the email to look for (lowercase)
 * @returns {Promise<object|undefined>} the user row, or undefined if not found
 */
export async function findUserByEmail(email) {
  let { rows } = await pool.query(
    'SELECT id, email, password_hash, created_at FROM users WHERE email = $1',
    [email]
  );
  return rows[0];
}

/**
 * Finds a user by id. Leaves out the password hash, since this is
 * what ends up in req.user on every request.
 * @param {number} id - user id
 * @returns {Promise<object|undefined>} the user, or undefined if not found
 */
export async function findUserById(id) {
  let { rows } = await pool.query(
    'SELECT id, email, created_at FROM users WHERE id = $1',
    [id]
  );
  return rows[0];
}
