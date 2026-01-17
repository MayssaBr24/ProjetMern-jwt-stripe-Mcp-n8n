const express = require('express');
const router = express.Router();
const {
    createCoupon,
    getAllCoupons,
    validateCoupon,
    updateCoupon,
    deleteCoupon
} = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route publique
router.get('/validate/:code', validateCoupon);

// Routes protégées admin
router.use(protect);
router.use(authorize('admin'));

router.post('/', createCoupon);
router.get('/', getAllCoupons);
router.put('/:id', updateCoupon);
router.delete('/:id', deleteCoupon);

module.exports = router;