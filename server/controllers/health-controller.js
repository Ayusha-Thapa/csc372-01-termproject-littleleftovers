/*
 * Name: Ayusha Thapa
 * Date: December 10, 2026
 * Course: CSC 372-01
 *
 * Controller for the health check route.
 */
import { getDatabaseTime } from '../models/health-model.js';

/**
 * GET /api/health - checks that the server is running and the database is connected.
 * Sends 200 if connected, 503 if the database can't be reached.
 * @param {object} req - express request
 * @param {object} res - express response
 */
export async function getHealth(req, res) {
  try {
    let databaseTime = await getDatabaseTime();
    res.json({ status: 'ok', database: 'connected', databaseTime });
  } catch (err) {
    console.error('Database check failed:', err.message);
    // 503 = server is up but the database isn't reachable
    res.status(503).json({ status: 'error', database: 'not connected' });
  }
}
