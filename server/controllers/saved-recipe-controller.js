/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Controller for the recipe box (saved recipes).
 * The user always comes from the session (req.user), never from the request body,
 * so nobody can read or change another person's recipes.
 */
import {
  getSavedRecipes,
  createSavedRecipe,
  updateSavedRecipe,
  deleteSavedRecipe,
} from '../models/saved-recipe-model.js';

let STATUSES = ['want_to_try', 'made_it'];
let MAX_NOTE_LENGTH = 1000;

/**
 * Reads the :id from the url as a positive whole number.
 * @param {string} value - req.params.id
 * @returns {number|null} the id, or null if it isn't valid
 */
function parseId(value) {
  let id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Checks a note and status (used by both POST and PUT).
 * @param {*} note - note from the request body
 * @param {*} status - status from the request body
 * @returns {string|null} an error message, or null if they're fine
 */
function checkNoteAndStatus(note, status) {
  if (note !== undefined && typeof note !== 'string') {
    return 'Note must be text.';
  }
  if (typeof note === 'string' && note.length > MAX_NOTE_LENGTH) {
    return `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`;
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return 'Status must be "want_to_try" or "made_it".';
  }
  return null;
}

/**
 * GET /api/saved-recipes - the logged-in user's saved recipes.
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function listSavedRecipes(req, res, next) {
  try {
    let recipes = await getSavedRecipes(req.user.id);
    res.json(recipes);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/saved-recipes - saves a recipe to the recipe box.
 * Body: { spoonacularId, title, imageUrl, note?, status? }
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function addSavedRecipe(req, res, next) {
  try {
    let body = req.body || {};
    let spoonacularId = Number(body.spoonacularId);
    let title = typeof body.title === 'string' ? body.title.trim() : '';
    let imageUrl = body.imageUrl || null;

    if (!Number.isInteger(spoonacularId) || spoonacularId < 1) {
      return res.status(400).json({ error: 'spoonacularId must be a positive whole number.' });
    }
    if (!title || title.length > 300) {
      return res.status(400).json({ error: 'A recipe title is required (300 characters max).' });
    }
    // only allow normal https image links
    if (imageUrl !== null && (typeof imageUrl !== 'string' || !imageUrl.startsWith('https://') || imageUrl.length > 500)) {
      return res.status(400).json({ error: 'imageUrl must be an https link.' });
    }
    let problem = checkNoteAndStatus(body.note, body.status);
    if (problem) {
      return res.status(400).json({ error: problem });
    }

    let recipe = await createSavedRecipe(req.user.id, {
      spoonacularId,
      title,
      imageUrl,
      note: body.note ?? '',
      status: body.status ?? 'want_to_try',
    });
    res.status(201).json(recipe);
  } catch (err) {
    // 23505 = unique rule broken: this user already saved this recipe
    if (err.code === '23505') {
      return res.status(409).json({ error: 'This recipe is already in your recipe box.' });
    }
    next(err);
  }
}

/**
 * PUT /api/saved-recipes/:id - updates the note and/or cooking status.
 * Body: { note?, status? } (at least one)
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function editSavedRecipe(req, res, next) {
  try {
    let id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Saved recipe id must be a positive whole number.' });
    }

    let { note, status } = req.body || {};
    if (note === undefined && status === undefined) {
      return res.status(400).json({ error: 'Send a note or a status to update.' });
    }
    let problem = checkNoteAndStatus(note, status);
    if (problem) {
      return res.status(400).json({ error: problem });
    }

    let recipe = await updateSavedRecipe(id, req.user.id, { note: note ?? null, status: status ?? null });
    // 404 for both "doesn't exist" and "belongs to someone else",
    // so other people's recipe ids aren't given away
    if (!recipe) {
      return res.status(404).json({ error: 'Saved recipe not found.' });
    }
    res.json(recipe);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/saved-recipes/:id - removes a recipe from the recipe box.
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function removeSavedRecipe(req, res, next) {
  try {
    let id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Saved recipe id must be a positive whole number.' });
    }

    let deleted = await deleteSavedRecipe(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Saved recipe not found.' });
    }
    // 204 = it worked, nothing to send back
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
