const mongoose = require('mongoose');
const validator = require('validator');

const clientSchema = new mongoose.Schema({
    // Informations personnelles
    firstName: {
        type: String,
        required: [true, 'Le prénom est requis'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'Le nom est requis'],
        trim: true
    },
    email: {
        type: String,
        required: [true, "L'email est requis"],
        unique: true,
        lowercase: true,
        validate: [validator.isEmail, 'Email invalide']
    },
    phone: {
        type: String,
        required: [true, 'Le téléphone est requis']
        // COMMENTE la validation pour l'instant
        // validate: {
        //     validator: function(v) {
        //         return true; // Accepte tout
        //     },
        //     message: 'Numéro de téléphone invalide'
        // }
    },
    secondaryPhone: {
        type: String,
        validate: {
            validator: function(v) {
                return !v || /^[0-9]{10,15}$/.test(v);
            },
            message: 'Numéro de téléphone secondaire invalide'
        }
    },

    // Adresse
    address: {
        street: {
            type: String,
            required: [true, 'La rue est requise']
        },
        city: {
            type: String,
            required: [true, 'La ville est requise']
        },
        postalCode: {
            type: String,
            required: [true, 'Le code postal est requis']
        },
        country: {
            type: String,
            default: 'France'
        }
    },

    // Informations professionnelles
    profession: {
        type: String,
        trim: true
    },
    company: {
        type: String,
        trim: true
    },
    incomeRange: {
        type: String,
        enum: ['<25k', '25k-50k', '50k-75k', '75k-100k', '>100k', 'non-déclaré'],
        default: 'non-déclaré'
    },

    // Préférences d'achat
    preferences: {
        preferredMake: [String],
        preferredBodyType: [String],
        budgetMin: {
            type: Number,
            min: 0
        },
        budgetMax: {
            type: Number,
            min: 0
        },
        fuelTypePreference: [String],
        maxMileage: Number,
        featuresPriority: [String],

        // Préférences de contact
        contactMethod: {
            type: String,
            enum: ['email', 'phone', 'sms', 'whatsapp', 'any'],
            default: 'email'
        },
        preferredContactTime: {
            type: String,
            enum: ['morning', 'afternoon', 'evening', 'any'],
            default: 'any'
        },
        newsletterSubscription: {
            type: Boolean,
            default: true
        },
        marketingConsent: {
            type: Boolean,
            default: true
        }
    },

    // Historique d'achat
    purchaseHistory: [{
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Vehicle'
        },
        purchaseDate: {
            type: Date,
            default: Date.now
        },
        price: Number,
        financing: {
            type: String,
            enum: ['cash', 'loan', 'lease']
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'cancelled', 'refunded']
        }
    }],

    // Historique d'intérêts
    viewedVehicles: [{
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Vehicle'
        },
        viewedAt: {
            type: Date,
            default: Date.now
        },
        viewedCount: {
            type: Number,
            default: 1
        }
    }],

    savedVehicles: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle'
    }],

    // Notes et suivi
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
            enum: ['general', 'followup', 'issue', 'positive'],
            default: 'general'
        }
    }],

    // Statut du client
    status: {
        type: String,
        enum: ['prospect', 'lead', 'active', 'inactive', 'lost'],
        default: 'prospect'
    },

    // Score de client
    clientScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 50
    },

    // Dernière activité
    lastContactDate: Date,
    lastPurchaseDate: Date,

    // Source du client
    source: {
        type: String,
        enum: ['website', 'referral', 'walk-in', 'event', 'social-media', 'other'],
        default: 'website'
    },
    referralCode: String,

    // Métadonnées
    tags: [String],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
});

// Mettre à jour updatedAt avant chaque sauvegarde
clientSchema.pre('save', function(next) {
    this.updatedAt = Date.now();

    // Calculer automatiquement le score client
    if (this.isModified('purchaseHistory') || this.isModified('status')) {
        this.calculateClientScore();
    }

    // Mettre à jour la date de dernier contact si des notes sont ajoutées
    if (this.isModified('notes') && this.notes.length > 0) {
        this.lastContactDate = Date.now();
    }

    next();
});

// Méthode pour calculer le score client
clientSchema.methods.calculateClientScore = function() {
    let score = 50; // Score de base

    // Points basés sur le statut
    const statusScores = {
        'prospect': 30,
        'lead': 50,
        'active': 80,
        'inactive': 20,
        'lost': 0
    };
    score = statusScores[this.status] || 50;

    // Bonus pour achats
    if (this.purchaseHistory && this.purchaseHistory.length > 0) {
        const completedPurchases = this.purchaseHistory.filter(p => p.status === 'completed');
        score += completedPurchases.length * 5;

        // Bonus pour achats récents (< 1 an)
        const recentPurchases = completedPurchases.filter(p => {
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
            return p.purchaseDate > oneYearAgo;
        });
        score += recentPurchases.length * 10;
    }

    // Bonus pour engagement
    if (this.viewedVehicles && this.viewedVehicles.length > 10) {
        score += 10;
    }

    // Bonus pour véhicules sauvegardés
    if (this.savedVehicles && this.savedVehicles.length > 0) {
        score += this.savedVehicles.length * 2;
    }

    // Limiter le score entre 0 et 100
    this.clientScore = Math.max(0, Math.min(100, score));

    return this.clientScore;
};

// Méthode pour ajouter un véhicule vu
clientSchema.methods.addViewedVehicle = async function(vehicleId) {
    const existingView = this.viewedVehicles.find(v => v.vehicle.toString() === vehicleId.toString());

    if (existingView) {
        existingView.viewedCount += 1;
        existingView.viewedAt = Date.now();
    } else {
        this.viewedVehicles.push({
            vehicle: vehicleId,
            viewedAt: Date.now(),
            viewedCount: 1
        });
    }

    await this.save();
    return this;
};

// Méthode pour ajouter une note
clientSchema.methods.addNote = async function(content, createdBy, type = 'general') {
    this.notes.push({
        content,
        createdBy,
        type,
        createdAt: Date.now()
    });

    this.lastContactDate = Date.now();
    await this.save();
    return this;
};

// Index pour les recherches fréquentes
clientSchema.index({ firstName: 'text', lastName: 'text', email: 'text' });
clientSchema.index({ status: 1 });
clientSchema.index({ 'address.city': 1 });
clientSchema.index({ createdAt: -1 });
clientSchema.index({ clientScore: -1 });

module.exports = mongoose.model('Client', clientSchema);