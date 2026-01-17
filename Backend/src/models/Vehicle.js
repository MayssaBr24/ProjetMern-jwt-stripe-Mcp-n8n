const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    // Informations de base
    make: {
        type: String,
        required: [true, 'La marque est requise'],
        trim: true
    },
    model: {
        type: String,
        required: [true, 'Le modèle est requis'],
        trim: true
    },
    year: {
        type: Number,
        required: [true, "L'année est requise"],
        min: [1900, 'Année invalide'],
        max: [new Date().getFullYear() + 1, 'Année dans le futur']
    },
    price: {
        type: Number,
        required: [true, 'Le prix est requis'],
        min: [0, 'Le prix ne peut pas être négatif']
    },
    mileage: {
        type: Number,
        required: [true, 'Le kilométrage est requis'],
        min: [0, 'Le kilométrage ne peut pas être négatif']
    },

    // Caractéristiques détaillées
    fuelType: {
        type: String,
        enum: ['essence', 'diesel', 'électrique', 'hybride', 'gpl'],
        required: true
    },
    transmission: {
        type: String,
        enum: ['manuelle', 'automatique', 'semi-automatique'],
        required: true
    },
    bodyType: {
        type: String,
        enum: ['berline', 'break', 'suv', 'coupe', 'cabriolet', 'monospace', 'pickup'],
        required: true
    },
    color: {
        type: String,
        required: true
    },
    doors: {
        type: Number,
        min: [2, 'Minimum 2 portes'],
        max: [5, 'Maximum 5 portes']
    },
    seats: {
        type: Number,
        min: [2, 'Minimum 2 places'],
        max: [9, 'Maximum 9 places']
    },

    // État et historique
    condition: {
        type: String,
        enum: ['neuf', 'occasion-excellent', 'occasion-bon', 'occasion-moyen', 'à-réparer'],
        default: 'occasion-bon'
    },
    serviceHistory: {
        type: String,
        enum: ['complet', 'partiel', 'inconnu'],
        default: 'partiel'
    },
    accidentHistory: {
        type: Boolean,
        default: false
    },
    previousOwners: {
        type: Number,
        min: 1,
        default: 1
    },

    // État mécanique détaillé
    engineSize: {
        type: Number,
        required: true
    },
    power: {
        type: Number, // en chevaux
        required: true
    },
    co2Emissions: {
        type: Number,
        required: true
    },
    consumption: {
        urban: Number,
        extraUrban: Number,
        combined: Number
    },

    // Équipements
    features: [{
        type: String,
        enum: [
            'climatisation', 'gps', 'bluetooth', 'caméra-recul', 'radar-recul',
            'régulateur-vitesse', 'limiteur-vitesse', 'sièges-cuir', 'toit-ouvrant',
            'jantes-alliage', 'phases-xénon', 'aides-conduite', 'écran-tactile',
            'apple-carplay', 'android-auto', 'charge-wireless', 'keyless-go'
        ]
    }],

    // Documents
    documents: {
        registration: {
            type: String,
            enum: ['valide', 'expiré', 'manquant'],
            default: 'valide'
        },
        technicalInspection: {
            type: String,
            enum: ['valide', 'expiré', 'manquant'],
            default: 'valide'
        },
        maintenanceBook: {
            type: Boolean,
            default: true
        },
        invoice: {
            type: Boolean,
            default: true
        }
    },

    // Photos
    images: [{
        url: String,
        alt: String,
        isMain: {
            type: Boolean,
            default: false
        }
    }],

    // Gestion du stock
    status: {
        type: String,
        enum: ['available', 'reserved', 'sold', 'under-maintenance'],
        default: 'available'
    },
    location: {
        type: String,
        required: true
    },
    vin: {
        type: String,
        unique: true,
        sparse: true,
        uppercase: true,
        match: [/^[A-HJ-NPR-Z0-9]{17}$/, 'VIN invalide']
    },

    // Métadonnées
    description: {
        type: String,
        maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
    },
    keywords: [String],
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
vehicleSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Index pour les recherches fréquentes
vehicleSchema.index({ make: 1, model: 1 });
vehicleSchema.index({ price: 1 });
vehicleSchema.index({ status: 1 });
vehicleSchema.index({ year: -1 });

// Méthode pour obtenir les statistiques d'un véhicule
vehicleSchema.methods.getStats = function() {
    const age = new Date().getFullYear() - this.year;
    const pricePerKm = this.mileage > 0 ? (this.price / this.mileage).toFixed(2) : 0;

    return {
        age,
        pricePerKm,
        marketValueScore: this.calculateMarketScore()
    };
};

// Méthode pour calculer un score de valeur marché (exemple simplifié)
vehicleSchema.methods.calculateMarketScore = function() {
    let score = 100;

    // Ajustements basés sur l'état
    const conditionScores = {
        'neuf': 100,
        'occasion-excellent': 90,
        'occasion-bon': 80,
        'occasion-moyen': 60,
        'à-réparer': 30
    };

    score = conditionScores[this.condition] || 80;

    // Ajustement pour kilométrage élevé
    if (this.mileage > 200000) score -= 20;
    else if (this.mileage > 100000) score -= 10;

    // Ajustement pour historique d'accident
    if (this.accidentHistory) score -= 15;

    return Math.max(0, score);
};

module.exports = mongoose.model('Vehicle', vehicleSchema);