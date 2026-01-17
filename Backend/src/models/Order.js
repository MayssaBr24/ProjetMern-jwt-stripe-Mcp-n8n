const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    unitPrice: {
        type: Number,
        required: true
    },
    selectedOptions: {
        warranty: {
            type: String,
            enum: ['none', '6-months', '12-months', '24-months'],
            default: 'none'
        },
        delivery: {
            type: String,
            enum: ['pickup', 'standard', 'express'],
            default: 'pickup'
        },
        accessories: [{
            name: String,
            price: Number
        }]
    },
    totalPrice: {
        type: Number,
        required: true
    }
});

const paymentSchema = new mongoose.Schema({
    method: {
        type: String,
        enum: ['credit_card', 'bank_transfer', 'finance', 'cash'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
        default: 'pending'
    },
    transactionId: String,
    amount: Number,
    currency: {
        type: String,
        default: 'EUR'
    },
    paymentDetails: {
        // Pour carte bancaire (simulé, ne stockez jamais les vrais détails)
        last4: String,
        brand: String,
        // Pour virement bancaire
        bankName: String,
        iban: String,
        // Pour financement
        financeCompany: String,
        contractNumber: String
    },
    paymentDate: Date,
    receiptUrl: String
});

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true,
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    items: [orderItemSchema],

    // Prix
    subtotal: {
        type: Number,
        required: true
    },
    tax: {
        type: Number,
        default: 0
    },
    shippingCost: {
        type: Number,
        default: 0
    },
    discount: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        required: true
    },

    // Adresse de livraison
    shippingAddress: {
        street: String,
        city: String,
        postalCode: String,
        country: String,
        contactName: String,
        contactPhone: String
    },

    // Adresse de facturation
    billingAddress: {
        sameAsShipping: {
            type: Boolean,
            default: true
        },
        street: String,
        city: String,
        postalCode: String,
        country: String,
        companyName: String,
        vatNumber: String
    },

    // Statut de la commande
    status: {
        type: String,
        enum: [
            'pending',           // Commande créée
            'payment_pending',   // En attente de paiement
            'payment_processing',// Paiement en cours
            'paid',              // Payé
            'processing',        // En traitement
            'ready_for_delivery',// Prêt pour livraison
            'shipped',           // Expédié
            'delivered',         // Livré
            'cancelled',         // Annulé
            'refunded'           // Remboursé
        ],
        default: 'pending'
    },

    // Paiement
    payment: paymentSchema,

    // Livraison
    delivery: {
        method: String,
        trackingNumber: String,
        carrier: String,
        estimatedDelivery: Date,
        actualDelivery: Date,
        notes: String
    },

    // Documents
    invoiceNumber: String,
    invoiceDate: Date,
    invoiceUrl: String,

    // Financement
    financing: {
        approved: Boolean,
        company: String,
        contractNumber: String,
        monthlyPayment: Number,
        term: Number, // en mois
        interestRate: Number
    },

    // Métadonnées
    notes: [{
        content: String,
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        },
        type: {
            type: String,
            enum: ['system', 'admin', 'customer']
        }
    }],

    coupon: {
        code: String,
        discountAmount: Number
    },

    // Dates importantes
    orderDate: {
        type: Date,
        default: Date.now
    },
    paymentDueDate: Date,
    expectedDeliveryDate: Date,
    completedAt: Date,
    cancelledAt: Date,

    // Agent/Conseiller
    salesAgent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Générer un numéro de commande unique
orderSchema.pre('save', async function(next) {
    if (!this.orderNumber) {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        // Générer un suffixe aléatoire
        const randomSuffix = Math.floor(1000 + Math.random() * 9000);

        // Trouver le dernier numéro du jour
        const lastOrder = await this.constructor.findOne({
            orderNumber: new RegExp(`^CMD-${year}${month}${day}`)
        }).sort({ orderNumber: -1 });

        let sequence = 1;
        if (lastOrder && lastOrder.orderNumber) {
            const lastSequence = parseInt(lastOrder.orderNumber.slice(-4));
            sequence = lastSequence + 1;
        } else {
            sequence = randomSuffix;
        }

        this.orderNumber = `CMD-${year}${month}${day}-${String(sequence).padStart(4, '0')}`;
    }

    this.updatedAt = Date.now();
    next();
});

// Calculer automatiquement les totaux
orderSchema.pre('save', function(next) {
    if (this.isModified('items')) {
        let subtotal = 0;

        this.items.forEach(item => {
            item.totalPrice = item.unitPrice * item.quantity;
            subtotal += item.totalPrice;
        });

        this.subtotal = subtotal;
        this.total = subtotal + this.tax + this.shippingCost - this.discount;
    }

    next();
});

// Méthode pour générer une facture
orderSchema.methods.generateInvoice = function() {
    const invoiceDate = this.invoiceDate || new Date();
    const invoiceNumber = this.invoiceNumber || `FACT-${this.orderNumber.slice(4)}`;

    return {
        invoiceNumber,
        invoiceDate,
        orderNumber: this.orderNumber,
        client: this.client,
        items: this.items,
        subtotal: this.subtotal,
        tax: this.tax,
        shippingCost: this.shippingCost,
        discount: this.discount,
        total: this.total,
        paymentMethod: this.payment.method,
        billingAddress: this.billingAddress
    };
};

// Méthode pour mettre à jour le statut
orderSchema.methods.updateStatus = async function(newStatus, note = null, userId = null) {
    const oldStatus = this.status;
    this.status = newStatus;

    // Mettre à jour les dates selon le statut
    const now = new Date();
    switch (newStatus) {
        case 'paid':
            this.payment.status = 'completed';
            this.payment.paymentDate = now;
            break;
        case 'delivered':
            this.delivery.actualDelivery = now;
            this.completedAt = now;
            break;
        case 'cancelled':
            this.cancelledAt = now;
            break;
    }

    // Ajouter une note si fournie
    if (note) {
        this.notes.push({
            content: `Statut changé de ${oldStatus} à ${newStatus}. ${note}`,
            createdBy: userId,
            type: 'system',
            createdAt: now
        });
    }

    await this.save();
    return this;
};

// Index pour les recherches
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ client: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderDate: -1 });
orderSchema.index({ 'payment.transactionId': 1 });

module.exports = mongoose.model('Order', orderSchema);