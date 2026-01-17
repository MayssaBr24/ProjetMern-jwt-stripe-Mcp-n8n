const express = require('express');
const router = express.Router();
const {
    getAllVehicles,
    getVehicleById,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    searchVehicles,
    getVehicleStats,
    uploadVehicleImages
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Routes publiques
router.get('/', getAllVehicles);
router.get('/search', searchVehicles);
router.get('/:id', getVehicleById);

// Routes protégées
router.use(protect);

// Routes admin/agent
router.post('/', authorize('admin', 'agent'), createVehicle);
router.put('/:id', authorize('admin', 'agent'), updateVehicle);
router.delete('/:id', authorize('admin'), deleteVehicle);
router.post('/:id/images', authorize('admin', 'agent'), uploadVehicleImages);
router.get('/stats/overview', authorize('admin'), getVehicleStats);

module.exports = router;