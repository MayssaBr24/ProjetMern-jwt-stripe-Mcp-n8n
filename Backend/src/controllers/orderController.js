const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Vehicle = require('../models/Vehicle');
const Client = require('../models/Client');
const Coupon = require('../models/Coupon');
const stripeService = require('../utils/stripeService');

// @desc    Créer une commande depuis le panier
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
    try {
        const {
            shippingAddress,
            billingAddress,
            paymentMethod = 'credit_card',
            clientId,
            notes,
            deliveryMethod = 'pickup'
        } = req.body;

        // Récupérer le panier
        const cart = await Cart.findOne({ user: req.user.id })
            .populate('items.vehicle');

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Le panier est vide'
            });
        }

        // Vérifier la disponibilité des véhicules
        for (const item of cart.items) {
            const vehicle = await Vehicle.findById(item.vehicle._id);
            if (!vehicle || vehicle.status !== 'available') {
                return res.status(400).json({
                    success: false,
                    message: `Le véhicule ${item.vehicle.make} ${item.vehicle.model} n'est plus disponible`
                });
            }
        }


        // Récupérer ou créer le client
        let client;
        if (clientId) {
            client = await Client.findById(clientId);
        } else {
            // Créer un client à partir des infos utilisateur
            client = await Client.findOne({ email: req.user.email });
            if (!client) {
                client = await Client.create({
                    firstName: req.user.firstName,
                    lastName: req.user.lastName,                    email: req.user.email,
                    phone: req.user.phone,
                    address: shippingAddress,
                    createdBy: req.user.id,
                    status: 'active',
                    source: 'website'
                });
            }
        }

        if (!client) {
            return res.status(400).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        // Calculer les frais de livraison
        let shippingCost = 0;
        if (deliveryMethod === 'standard') {
            shippingCost = 200; // 200€
        } else if (deliveryMethod === 'express') {
            shippingCost = 400; // 400€
        }

        // Préparer les items de la commande
        const orderItems = cart.items.map(item => ({
            vehicle: item.vehicle._id,
            quantity: item.quantity,
            unitPrice: item.priceAtTime,
            selectedOptions: item.selectedOptions,
            totalPrice: item.priceAtTime * item.quantity
        }));

        // Calculer les totaux
        const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
        const discount = cart.coupon ? cart.calculateTotal().discount : 0;
        const total = subtotal + shippingCost - discount;
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        // Créer la commande
        const order = await Order.create({
            orderNumber,
            user: req.user.id,
            client: client._id,
            items: orderItems,
            subtotal,
            shippingCost,
            discount,
            total,
            shippingAddress: {
                ...shippingAddress,
                contactName: `${client.firstName} ${client.lastName}`,
                contactPhone: client.phone
            },
            billingAddress: billingAddress || {
                sameAsShipping: true,
                ...shippingAddress
            },
            status: 'pending',
            payment: {
                method: paymentMethod,
                status: 'pending'
            },
            delivery: {
                method: deliveryMethod
            },
            salesAgent: req.user.role === 'agent' ? req.user.id : null,
            notes: notes ? [{
                content: notes,
                createdBy: req.user.id,
                type: 'customer'
            }] : []
        });

        // Si paiement par carte, créer une session Stripe
        let stripeSession = null;
        if (paymentMethod === 'credit_card') {
            try {
                stripeSession = await stripeService.createCheckoutSession(
                    order,
                    `${process.env.FRONTEND_URL}/checkout/success?orderId=${order._id}`,
                    `${process.env.FRONTEND_URL}/checkout/cancel?orderId=${order._id}`
                );

                // Sauvegarder l'ID de session Stripe
                order.payment.transactionId = stripeSession.id;
                await order.save();
            } catch (stripeError) {
                console.error('Stripe session creation failed:', stripeError);
                // Continuer sans Stripe pour les autres méthodes de paiement
            }
        }

        // Vider le panier après création de la commande
        await Cart.findOneAndUpdate(
            { user: req.user.id },
            { items: [], coupon: null }
        );

        res.status(201).json({
            success: true,
            message: 'Commande créée avec succès',
            order,
            stripeSession: stripeSession ? {
                id: stripeSession.id,
                url: stripeSession.url
            } : null
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Vérifier le statut d'une session Stripe
// @route   GET /api/orders/verify-payment/:sessionId
// @access  Private
exports.verifyPayment = async (req, res) => {
    try {
        const { sessionId } = req.params;

        // Récupérer la session Stripe
        const session = await stripeService.retrieveSession(sessionId);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Session de paiement non trouvée'
            });
        }

        // Trouver la commande associée
        const order = await Order.findOne({
            'payment.transactionId': sessionId
        }).populate('client items.vehicle');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        // Mettre à jour le statut selon le paiement Stripe
        if (session.payment_status === 'paid') {
            await order.updateStatus('paid', 'Paiement confirmé via Stripe', req.user.id);

            // Mettre à jour le statut des véhicules
            for (const item of order.items) {
                await Vehicle.findByIdAndUpdate(item.vehicle, {
                    status: 'sold'
                });
            }

            // Mettre à jour le client
            await Client.findByIdAndUpdate(order.client, {
                $push: {
                    purchaseHistory: {
                        vehicle: order.items[0].vehicle,
                        purchaseDate: new Date(),
                        price: order.total,
                        financing: order.payment.method,
                        status: 'completed'
                    }
                },
                lastPurchaseDate: new Date(),
                status: 'active'
            });
        }

        res.status(200).json({
            success: true,
            paymentStatus: session.payment_status,
            orderStatus: order.status,
            order,
            sessionDetails: {
                id: session.id,
                amount_total: session.amount_total / 100,
                currency: session.currency,
                customer_email: session.customer_email,
                shipping: session.shipping_details
            }
        });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Webhook Stripe pour les paiements
// @route   POST /api/orders/webhook
// @access  Public (accessible uniquement par Stripe)
exports.stripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        // Vérifier la signature du webhook
        event = stripeService.constructEvent(req.body, sig);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Gérer les différents types d'événements
    switch (event.type) {
        case 'checkout.session.completed':
            await handleCheckoutSessionCompleted(event.data.object);
            break;
        case 'payment_intent.succeeded':
            await handlePaymentIntentSucceeded(event.data.object);
            break;
        case 'payment_intent.payment_failed':
            await handlePaymentIntentFailed(event.data.object);
            break;
        case 'charge.refunded':
            await handleChargeRefunded(event.data.object);
            break;
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
};

// Fonctions de gestion des webhooks
async function handleCheckoutSessionCompleted(session) {
    try {
        const orderId = session.metadata.orderId;
        const order = await Order.findById(orderId);

        if (order && session.payment_status === 'paid') {
            await order.updateStatus('paid', 'Paiement confirmé via webhook Stripe');

            // Mettre à jour le statut des véhicules
            for (const item of order.items) {
                await Vehicle.findByIdAndUpdate(item.vehicle, {
                    status: 'sold'
                });
            }

            console.log(`Order ${order.orderNumber} marked as paid via webhook`);
        }
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    } catch (error) {
        console.error('Error handling checkout session completed:', error);
    }
}

async function handlePaymentIntentSucceeded(paymentIntent) {
    console.log('PaymentIntent was successful:', paymentIntent.id);
}

async function handlePaymentIntentFailed(paymentIntent) {
    try {
        const order = await Order.findOne({
            'payment.transactionId': paymentIntent.id
        });

        if (order) {
            await order.updateStatus('cancelled', 'Paiement échoué via Stripe');
            console.log(`Order ${order.orderNumber} payment failed`);
        }
    } catch (error) {
        console.error('Error handling payment intent failed:', error);
    }
}
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        })
            .populate('items.vehicle')
            .sort('-createdAt');

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
async function handleChargeRefunded(charge) {
    try {
        const order = await Order.findOne({
            'payment.transactionId': charge.payment_intent
        });

        if (order) {
            await order.updateStatus('refunded', 'Remboursement effectué via Stripe');
            console.log(`Order ${order.orderNumber} refunded`);
        }
    } catch (error) {
        console.error('Error handling charge refunded:', error);
    }
}

// @desc    Créer un Payment Intent direct (sans checkout session)
// @route   POST /api/orders/create-payment-intent
// @access  Private
exports.createPaymentIntent = async (req, res) => {
    try {
        const { orderId, savePaymentMethod = false } = req.body;

        const order = await Order.findById(orderId).populate('client');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'La commande ne peut plus être payée'
            });
        }

        // Créer ou récupérer le client Stripe
        let stripeCustomer = null;
        try {
            stripeCustomer = await stripeService.createCustomer(
                order.client.email,
                `${order.client.firstName} ${order.client.lastName}`,
                order.client.phone
            );
        } catch (customerError) {
            console.warn('Could not create Stripe customer:', customerError);
        }

        // Créer le Payment Intent
        const paymentIntent = await stripeService.createPaymentIntent(
            order.total,
            stripeCustomer ? stripeCustomer.id : null,
            {
                orderId: order._id.toString(),
                orderNumber: order.orderNumber,
                clientId: order.client._id.toString()
            }
        );

        // Sauvegarder l'ID du Payment Intent
        order.payment.transactionId = paymentIntent.id;
        if (stripeCustomer) {
            order.payment.paymentDetails = {
                ...order.payment.paymentDetails,
                customerId: stripeCustomer.id
            };
        }
        await order.save();

        res.status(200).json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
            publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
        });
    } catch (error) {
        console.error('Create payment intent error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Rembourser une commande
// @route   POST /api/orders/:id/refund
// @access  Private/Admin
exports.refundOrder = async (req, res) => {
    try {
        const { amount, reason } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        if (!order.payment.transactionId) {
            return res.status(400).json({
                success: false,
                message: 'Cette commande n\'a pas de transaction de paiement'
            });
        }

        if (order.payment.status !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Seules les commandes payées peuvent être remboursées'
            });
        }

        // Effectuer le remboursement Stripe
        const refund = await stripeService.createRefund(
            order.payment.transactionId,
            amount || order.total
        );

        // Mettre à jour la commande
        order.payment.status = 'refunded';
        await order.updateStatus('refunded',
            `Remboursement effectué: ${reason || 'Sans raison spécifiée'}. ID Stripe: ${refund.id}`,
            req.user.id
        );

        // Remettre les véhicules en stock
        for (const item of order.items) {
            await Vehicle.findByIdAndUpdate(item.vehicle, {
                status: 'available'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Remboursement effectué avec succès',
            refund: {
                id: refund.id,
                amount: refund.amount / 100,
                status: refund.status
            },
            order
        });
    } catch (error) {
        console.error('Refund order error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Récupérer toutes les commandes
// @route   GET /api/orders
// @access  Private/Admin/Agent
exports.getAllOrders = async (req, res) => {
    try {
        // Filtres
        let query = {};
        if (req.user.role === 'agent') {
            query.$or = [
                { user: req.user.id },
                { salesAgent: req.user.id }
            ];
        }

        if (req.query.status) query.status = req.query.status;
        if (req.query.startDate || req.query.endDate) {
            query.orderDate = {};
            if (req.query.startDate) query.orderDate.$gte = new Date(req.query.startDate);
            if (req.query.endDate) query.orderDate.$lte = new Date(req.query.endDate);
        }

        // Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;

        // Exécuter la requête
        const orders = await Order.find(query)
            .populate('user', 'name email')
            .populate('client', 'firstName lastName email')
            .populate('items.vehicle', 'make model year')
            .sort({ orderDate: -1 })
            .skip(startIndex)
            .limit(limit);

        const total = await Order.countDocuments(query);

        res.status(200).json({
            success: true,
            count: orders.length,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                total
            },
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Récupérer une commande par ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email phone')
            .populate('client', 'firstName lastName email phone address')
            .populate('items.vehicle', 'make model year price images vin')
            .populate('salesAgent', 'name email');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        // Vérifier les autorisations
        if (req.user.role !== 'admin' &&
            order.user.toString() !== req.user.id &&
            order.salesAgent?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Non autorisé à voir cette commande'
            });
        }

        res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Mettre à jour le statut d'une commande
// @route   PUT /api/orders/:id/status
// @access  Private/Admin/Agent
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status, note } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        // Vérifier les autorisations
        if (req.user.role !== 'admin' && order.salesAgent?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Non autorisé à modifier cette commande'
            });
        }

        // Mettre à jour le statut
        await order.updateStatus(status, note, req.user.id);

        // Si la commande est livrée, mettre à jour le client
        if (status === 'delivered') {
            await Client.findByIdAndUpdate(order.client, {
                lastPurchaseDate: new Date()
            });
        }

        res.status(200).json({
            success: true,
            message: 'Statut de la commande mis à jour',
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Obtenir les statistiques des ventes
// @route   GET /api/orders/stats/overview
// @access  Private/Admin
exports.getSalesStats = async (req, res) => {
    try {
        // Période par défaut : 30 derniers jours
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);

        // Total des ventes
        const totalSales = await Order.aggregate([
            { $match: { status: 'delivered', orderDate: { $gte: startDate, $lte: endDate } } },
            { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }
        ]);

        // Ventes par jour
        const salesByDay = await Order.aggregate([
            { $match: { status: 'delivered', orderDate: { $gte: startDate, $lte: endDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$orderDate' } },
                    total: { $sum: '$total' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Méthodes de paiement
        const paymentMethods = await Order.aggregate([
            { $match: { status: 'delivered', orderDate: { $gte: startDate, $lte: endDate } } },
            { $group: { _id: '$payment.method', total: { $sum: '$total' }, count: { $sum: 1 } } },
            { $sort: { total: -1 } }
        ]);

        // Top véhicules vendus
        const topVehicles = await Order.aggregate([
            { $match: { status: 'delivered', orderDate: { $gte: startDate, $lte: endDate } } },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.vehicle',
                    totalSold: { $sum: '$items.quantity' },
                    revenue: { $sum: { $multiply: ['$items.unitPrice', '$items.quantity'] } }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 10 }
        ]);

        // Remplir les détails des véhicules
        for (let vehicle of topVehicles) {
            const vehicleDetails = await Vehicle.findById(vehicle._id)
                .select('make model year');
            vehicle.details = vehicleDetails;
        }

        res.status(200).json({
            success: true,
            stats: {
                period: { startDate, endDate },
                totalSales: totalSales[0] || { total: 0, count: 0 },
                salesByDay,
                paymentMethods,
                topVehicles
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};