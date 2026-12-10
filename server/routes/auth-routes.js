/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Routes for /auth (signup, login, logout).
 */
import { Router } from 'express';
import { signup, login, getCurrentUser, logout } from '../controllers/auth-controller.js';

let router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', getCurrentUser);
// POST so a simple link or image on another site can't log someone out
router.post('/logout', logout);

export default router;
