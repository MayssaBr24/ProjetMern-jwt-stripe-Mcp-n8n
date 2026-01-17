const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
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
    priceAtTime: {
        type: Number,
        required: true
    },
    addedAt: {
        type: Date,
        default: Date.now
    }
});

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    items: [cartItemSchema],
    coupon: {
        code: String,
        discountType: {
            type: String,
            enum: ['percentage', 'fixed']
        },
        discountValue: Number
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

// Calculer le total du panier
cartSchema.methods.calculateTotal = function() {
    let subtotal = 0;

    // Calculer le total des items
    this.items.forEach(item => {
        let itemTotal = item.priceAtTime * item.quantity;

        // Ajouter le prix des accessoires
        if (item.selectedOptions.accessories) {
            item.selectedOptions.accessories.forEach(accessory => {
                itemTotal += accessory.price;
            });
        }

        // Ajouter le prix de la garantie
        const warrantyPrices = {
            'none': 0,
            '6-months': 500,
            '12-months': 800,
            '24-months': 1200
        };
        itemTotal += warrantyPrices[item.selectedOptions.warranty] || 0;

        // Ajouter le prix de livraison
        const deliveryPrices = {
            'pickup': 0,
            'standard': 200,
            'express': 400
        };
        itemTotal += deliveryPrices[item.selectedOptions.delivery] || 0;

        subtotal += itemTotal;
    });

    // Appliquer le coupon
    let total = subtotal;
    if (this.coupon && this.coupon.code) {
        if (this.coupon.discountType === 'percentage') {
            total = subtotal * (1 - this.coupon.discountValue / 100);
        } else if (this.coupon.discountType === 'fixed') {
            total = Math.max(0, subtotal - this.coupon.discountValue);
        }
    }

    return {
        subtotal,
        discount: subtotal - total,
        total,
        itemsCount: this.items.length
    };
};

// Mettre à jour updatedAt
cartSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Cart', cartSchema);