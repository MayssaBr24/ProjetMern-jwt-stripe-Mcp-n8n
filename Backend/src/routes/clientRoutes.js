const express = require('express');
const router = express.Router();
const {
    getAllClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
    addClientNote,
    addViewedVehicle,
    saveVehicleForClient,
    getClientRecommendations,
    getClientStats,
    advancedClientSearch
} = require('../controllers/clientController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Toutes les routes nécessitent une authentification
router.use(protect);

// Routes accessibles aux admin et agents
router.get('/', authorize('admin', 'agent'), getAllClients);
router.get('/search/advanced', authorize('admin', 'agent'), advancedClientSearch);
router.get('/stats/overview', authorize('admin'), getClientStats);
router.post('/', authorize('admin', 'agent'), createClient);
router.get('/:id', authorize('admin', 'agent'), getClientById);
router.put('/:id', authorize('admin', 'agent'), updateClient);
router.delete('/:id', authorize('admin'), deleteClient);

// Routes pour les actions sur les clients
router.post('/:id/notes', authorize('admin', 'agent'), addClientNote);
router.post('/:id/viewed-vehicle/:vehicleId', authorize('admin', 'agent'), addViewedVehicle);
router.post('/:id/save-vehicle/:vehicleId', authorize('admin', 'agent'), saveVehicleForClient);
router.get('/:id/recommendations', authorize('admin', 'agent'), getClientRecommendations);

module.exports = router;