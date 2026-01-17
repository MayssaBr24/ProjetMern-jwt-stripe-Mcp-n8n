import express from 'express';
import { launchAiCampaign } from '../controllers/marketingController.js';
// Optionnel : import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// On définit la route POST
// Tu peux ajouter 'protect' et 'admin' si tu veux que seul l'admin puisse cliquer
router.post('/launch', launchAiCampaign);

export default router;