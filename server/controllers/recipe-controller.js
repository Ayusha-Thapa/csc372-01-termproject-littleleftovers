/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Controller for recipe search and recipe details.
 * Checks the user's input, then asks the recipe model for data.
 */
import { searchRecipes, getRecipeById } from '../models/recipe-model.js';

// meal types the search form offers (spoonacular's "type" values)
let MEAL_TYPES = ['breakfast', 'main course', 'dessert'];

let MAX_INGREDIENTS = 10;

/**
 * Turns "Eggs, rice,  spinach" into ["eggs", "rice", "spinach"].
 * Removes blanks and repeats.
 * @param {string} text - comma-separated ingredients
 * @returns {string[]} cleaned-up ingredient list
 */
function parseIngredients(text) {
  let list = text
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item !== '');
  return [...new Set(list)];
}

/**
 * GET /api/recipes/search?ingredients=eggs,rice&type=breakfast&maxTime=30
 * Only ingredients is required.
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function getRecipeSearch(req, res, next) {
  try {
    let ingredients = parseIngredients(String(req.query.ingredients || ''));
    if (ingredients.length === 0) {
      return res.status(400).json({ error: 'Please enter at least one ingredient.' });
    }
    if (ingredients.length > MAX_INGREDIENTS) {
      return res.status(400).json({ error: `Please enter ${MAX_INGREDIENTS} ingredients or fewer.` });
    }

    let type = String(req.query.type || '').trim().toLowerCase();
    if (type && !MEAL_TYPES.includes(type)) {
      return res.status(400).json({ error: `Unknown meal type: ${type}` });
    }

    let maxTime;
    if (req.query.maxTime) {
      maxTime = Number(req.query.maxTime);
      if (!Number.isInteger(maxTime) || maxTime < 1 || maxTime > 600) {
        return res.status(400).json({ error: 'Max cooking time must be a whole number of minutes.' });
      }
    }

    let data = await searchRecipes({ ingredients, type, maxTime });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/recipes/:id - details for one recipe.
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {Function} next - passes errors to the error handler
 */
export async function getRecipeDetails(req, res, next) {
  try {
    let id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Recipe id must be a positive whole number.' });
    }

    let recipe = await getRecipeById(id);
    res.json(recipe);
  } catch (err) {
    next(err);
  }
}
