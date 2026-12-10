/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Routes for /api/saved-recipes (the recipe box). All of them need a login.
 */
import { Router } from 'express';
import { ensureAuth } from '../middleware/ensure-auth.js';
import {
  listSavedRecipes,
  addSavedRecipe,
  editSavedRecipe,
  removeSavedRecipe,
} from '../controllers/saved-recipe-controller.js';

let router = Router();

// runs before every route below
router.use(ensureAuth);

router.get('/', listSavedRecipes);
router.post('/', addSavedRecipe);
router.put('/:id', editSavedRecipe);
router.delete('/:id', removeSavedRecipe);

export default router;
