/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Model for the saved_recipes table (the user's recipe box).
 * Every query includes user_id, so a user can only ever touch their own rows.
 */
import { pool } from '../db/pool.js';

/**
 * Changes a database row into the camelCase shape the frontend uses.
 * @param {object} row - row from saved_recipes
 * @returns {object} the saved recipe
 */
function toSavedRecipe(row) {
  return {
    id: row.id,
    spoonacularId: row.spoonacular_id,
    title: row.title,
    imageUrl: row.image_url,
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Gets all of a user's saved recipes, newest first.
 * @param {number} userId - id of the logged-in user
 * @returns {Promise<object[]>} the user's saved recipes
 */
export async function getSavedRecipes(userId) {
  let { rows } = await pool.query(
    'SELECT * FROM saved_recipes WHERE user_id = $1 ORDER BY created_at DESC, id DESC',
    [userId]
  );
  return rows.map(toSavedRecipe);
}

/**
 * Saves a recipe to a user's recipe box.
 * Throws a database error with code 23505 if they already saved it.
 * @param {number} userId - id of the logged-in user
 * @param {object} recipe - { spoonacularId, title, imageUrl, note, status }
 * @returns {Promise<object>} the new saved recipe
 */
export async function createSavedRecipe(userId, recipe) {
  let { rows } = await pool.query(
    `INSERT INTO saved_recipes (user_id, spoonacular_id, title, image_url, note, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, recipe.spoonacularId, recipe.title, recipe.imageUrl, recipe.note, recipe.status]
  );
  return toSavedRecipe(rows[0]);
}

/**
 * Updates the note and/or status of one saved recipe.
 * COALESCE keeps the old value when a field isn't sent (null).
 * @param {number} id - saved recipe id
 * @param {number} userId - id of the logged-in user
 * @param {object} changes - { note, status } (either can be null)
 * @returns {Promise<object|undefined>} the updated recipe, or undefined if
 *   it doesn't exist or belongs to someone else
 */
export async function updateSavedRecipe(id, userId, changes) {
  let { rows } = await pool.query(
    `UPDATE saved_recipes
     SET note = COALESCE($1, note), status = COALESCE($2, status), updated_at = NOW()
     WHERE id = $3 AND user_id = $4
     RETURNING *`,
    [changes.note, changes.status, id, userId]
  );
  return rows[0] ? toSavedRecipe(rows[0]) : undefined;
}

/**
 * Removes one saved recipe.
 * @param {number} id - saved recipe id
 * @param {number} userId - id of the logged-in user
 * @returns {Promise<boolean>} true if a row was deleted
 */
export async function deleteSavedRecipe(id, userId) {
  let { rowCount } = await pool.query(
    'DELETE FROM saved_recipes WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rowCount > 0;
}
