const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    description: String,
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: true
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0
    },
    minPurchase: {
        type: Number,
        default: 0
    },
    validFrom: {
        type: Date,
        default: Date.now
    },
    validUntil: Date,
    maxUses: {
        type: Number,
        default: null
    },
    usedCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    applicableTo: [{
        type: String,
        enum: ['all', 'specific_makes', 'specific_models']
    }],
    specificMakes: [String],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Vérifier si le coupon est valide
couponSchema.methods.isValid = function(totalAmount = 0) {
    const now = new Date();

    if (!this.isActive) return false;
    if (this.validUntil && now > this.validUntil) return false;
    if (now < this.validFrom) return false;
    if (totalAmount < this.minPurchase) return false;
    if (this.maxUses && this.usedCount >= this.maxUses) return false;

    return true;
};

// Appliquer le coupon à un montant
couponSchema.methods.applyDiscount = function(amount) {
    if (!this.isValid(amount)) {
        throw new Error('Coupon invalide');
    }

    let discount = 0;
    if (this.discountType === 'percentage') {
        discount = amount * (this.discountValue / 100);
    } else {
        discount = Math.min(this.discountValue, amount);
    }

    return {
        discount,
        newAmount: amount - discount
    };
};

// Incrémenter le compteur d'utilisation
couponSchema.methods.incrementUse = async function() {
    this.usedCount += 1;
    await this.save();
};

module.exports = mongoose.model('Coupon', couponSchema);