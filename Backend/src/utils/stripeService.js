const Stripe = require('stripe');

class StripeService {
    constructor() {
        // 🔐 Sécurité : vérifier la présence de la clé Stripe
        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("❌ STRIPE_SECRET_KEY non définie dans le fichier .env");
        }


        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    }
    async createPaymentIntent(amount, customerId = null, metadata = {}) {
        return await this.stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: 'eur',
            customer: customerId,
            metadata,
            automatic_payment_methods: { enabled: true },
        });
    }

    /**
     * ==============================
     *  CHECKOUT SESSION
     * ==============================
     */

    async createCheckoutSession(order, successUrl, cancelUrl) {
        try {
            const lineItems = order.items.map(item => ({
                price_data: {
                    currency: 'eur',
                    product_data: {
                        name: `${item.vehicle.make} ${item.vehicle.model} (${item.vehicle.year})`,
                        description: `Kilométrage: ${item.vehicle.mileage}km | État: ${item.vehicle.condition}`,
                        images: item.vehicle.images?.length
                            ? [item.vehicle.images[0].url]
                            : [],
                        metadata: {
                            vehicleId: item.vehicle._id.toString(),
                            make: item.vehicle.make,
                            model: item.vehicle.model
                        }
                    },
                    unit_amount: Math.round(item.unitPrice * 100),
                },
                quantity: item.quantity,
            }));

            // Frais de livraison
            if (order.shippingCost > 0) {
                lineItems.push({
                    price_data: {
                        currency: 'eur',
                        product_data: { name: 'Frais de livraison' },
                        unit_amount: Math.round(order.shippingCost * 100),
                    },
                    quantity: 1,
                });
            }

            return await this.stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                mode: 'payment',
                line_items: lineItems,
                success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: cancelUrl,
                customer_email: order.client.email,
                client_reference_id: order._id.toString(),
                metadata: {
                    orderId: order._id.toString(),
                    orderNumber: order.orderNumber,
                    clientId: order.client._id.toString(),
                },
                shipping_address_collection: {
                    allowed_countries: ['FR', 'BE', 'CH', 'LU', 'MC'],
                },
            });

        } catch (error) {
            console.error("❌ Stripe Checkout Error:", error);
            throw error;
        }
    }

    /**
     * ==============================
     *  SESSION
     * ==============================
     */

    async retrieveSession(sessionId) {
        try {
            return await this.stripe.checkout.sessions.retrieve(sessionId, {
                expand: ['payment_intent', 'line_items']
            });
        } catch (error) {
            console.error("❌ Stripe Retrieve Session Error:", error);
            throw error;
        }
    }

    /**
     * ==============================
     *  PAYMENT / REFUND
     * ==============================
     */




    async createRefund(paymentIntentId, amount = null) {
        try {
            const params = { payment_intent: paymentIntentId };
            if (amount) params.amount = Math.round(amount * 100);
            return await this.stripe.refunds.create(params);
        } catch (error) {
            console.error("❌ Stripe Refund Error:", error);
            throw error;
        }
    }

    /**
     * ==============================
     *  CUSTOMER
     * ==============================
     */

    async createCustomer(email, name, phone = null) {
        try {
            return await this.stripe.customers.create({
                email,
                name,
                phone,
                metadata: { source: 'voitures-occasion' },
            });
        } catch (error) {
            console.error("❌ Stripe Create Customer Error:", error);
            throw error;
        }
    }

    /**
     * ==============================
     *  WEBHOOK
     * ==============================
     */

    constructEvent(payload, signature) {
        try {
            if (!process.env.STRIPE_WEBHOOK_SECRET) {
                throw new Error("❌ STRIPE_WEBHOOK_SECRET manquante");
            }

            return this.stripe.webhooks.constructEvent(
                payload,
                signature,
                process.env.STRIPE_WEBHOOK_SECRET
            );
        } catch (error) {
            console.error("❌ Stripe Webhook Error:", error.message);
            throw error;
        }
    }

    /**
     * ==============================
     *  PRODUITS / PRIX
     * ==============================
     */

    async createProduct(name, description, images = []) {
        try {
            return await this.stripe.products.create({
                name,
                description,
                images,
            });
        } catch (error) {
            console.error("❌ Stripe Create Product Error:", error);
            throw error;
        }
    }

    async createPrice(productId, unitAmount, interval = null) {
        try {
            const params = {
                product: productId,
                unit_amount: Math.round(unitAmount * 100),
                currency: 'eur',
            };

            if (interval) {
                params.recurring = { interval };
            }

            return await this.stripe.prices.create(params);
        } catch (error) {
            console.error("❌ Stripe Create Price Error:", error);
            throw error;
        }
    }
}

module.exports = StripeService; // ⚠️ exporte la classe, pas l'instance