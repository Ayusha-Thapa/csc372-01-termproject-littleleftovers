/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Routes for /api/recipes. Anyone can use these, no login needed.
 */
import { Router } from 'express';
import { getRecipeSearch, getRecipeDetails } from '../controllers/recipe-controller.js';

let router = Router();

// /search has to come before /:id, or "search" would be treated as an id
router.get('/search', getRecipeSearch);
router.get('/:id', getRecipeDetails);

export default router;
