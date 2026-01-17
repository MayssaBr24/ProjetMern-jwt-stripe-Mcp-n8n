const express = require('express');
const router = express.Router();
const {
    createOrder,
    verifyPayment,
    stripeWebhook,
    createPaymentIntent,
    refundOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    getSalesStats
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Webhook Stripe (pas d'authentification nécessaire)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Routes protégées
router.use(protect);

// Routes pour les clients
router.post('/', createOrder);
router.post('/create-payment-intent', createPaymentIntent);
router.get('/verify-payment/:sessionId', verifyPayment);
router.get('/:id', getOrderById);
// Routes admin/agent
router.get('/', authorize('admin', 'agent'), getAllOrders);
router.put('/:id/status', authorize('admin', 'agent'), updateOrderStatus);
router.get('/stats/overview', authorize('admin'), getSalesStats);
router.post('/:id/refund', authorize('admin'), refundOrder);

module.exports = router;