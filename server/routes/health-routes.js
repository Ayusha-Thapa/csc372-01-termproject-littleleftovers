/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Routes for /api/health.
 */
import { Router } from 'express';
import { getHealth } from '../controllers/health-controller.js';

let router = Router();

router.get('/', getHealth);

export default router;
