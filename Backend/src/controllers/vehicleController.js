const Vehicle = require('../models/Vehicle');
// @desc    Récupérer tous les véhicules
// @route   GET /api/vehicles
// @access  Public
exports.getAllVehicles = async (req, res) => {
    try {
        // Construction de la requête de filtrage
        let query = {};
        let sort = {};

        // Filtres de texte
        if (req.query.make) query.make = new RegExp(req.query.make, 'i');
        if (req.query.model) query.model = new RegExp(req.query.model, 'i');

        // Filtre PRIX avec validation
        if (req.query.minPrice || req.query.maxPrice) {
            query.price = {};

            if (req.query.minPrice) {
                const minPrice = Number(req.query.minPrice);
                if (!isNaN(minPrice) && minPrice >= 0) {
                    query.price.$gte = minPrice;
                }
            }

            if (req.query.maxPrice) {
                const maxPrice = Number(req.query.maxPrice);
                if (!isNaN(maxPrice) && maxPrice >= 0) {
                    query.price.$lte = maxPrice;
                }
            }

            // Si aucun prix valide, supprimer le filtre
            if (Object.keys(query.price).length === 0) {
                delete query.price;
            }
        }

        // Filtre ANNÉE avec validation
        if (req.query.minYear || req.query.maxYear) {
            query.year = {};

            if (req.query.minYear) {
                const minYear = Number(req.query.minYear);
                if (!isNaN(minYear) && minYear > 1900 && minYear <= new Date().getFullYear() + 1) {
                    query.year.$gte = minYear;
                }
            }

            if (req.query.maxYear) {
                const maxYear = Number(req.query.maxYear);
                if (!isNaN(maxYear) && maxYear > 1900 && maxYear <= new Date().getFullYear() + 1) {
                    query.year.$lte = maxYear;
                }
            }

            // Si aucune année valide, supprimer le filtre
            if (Object.keys(query.year).length === 0) {
                delete query.year;
            }
        }

        // Filtre KILOMÉTRAGE avec validation
        if (req.query.maxMileage) {
            const maxMileage = Number(req.query.maxMileage);
            if (!isNaN(maxMileage) && maxMileage >= 0) {
                query.mileage = { $lte: maxMileage };
            }
        }

        // Filtres simples
        if (req.query.fuelType) query.fuelType = req.query.fuelType;
        if (req.query.transmission) query.transmission = req.query.transmission;
        if (req.query.status) query.status = req.query.status;

        // Tri avec validation
        if (req.query.sort) {
            const sortBy = req.query.sort.split(':');
            const sortField = sortBy[0];
            const sortOrder = sortBy[1];

            // Valider que le champ de tri est autorisé
            const allowedSortFields = ['price', 'year', 'mileage', 'createdAt', 'make', 'model'];
            if (allowedSortFields.includes(sortField)) {
                sort[sortField] = sortOrder === 'desc' ? -1 : 1;
            } else {
                sort.createdAt = -1; // Défaut si champ invalide
            }
        } else {
            sort.createdAt = -1; // Tri par date décroissante par défaut
        }

        // Pagination avec validation
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10)); // Max 100 résultats
        const startIndex = (page - 1) * limit;

        // Log pour débogage (à retirer en production)
        console.log('📥 Query params:', req.query);
        console.log('🔍 MongoDB query:', JSON.stringify(query, null, 2));

        // Exécuter la requête
        const vehicles = await Vehicle.find(query)
            .sort(sort)
            .skip(startIndex)
            .limit(limit)
            .populate('createdBy', 'name email');

        const total = await Vehicle.countDocuments(query);

        // Pagination response
        const pagination = {
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            total,
            hasNextPage: page < Math.ceil(total / limit),
            hasPrevPage: page > 1
        };

        res.status(200).json({
            success: true,
            count: vehicles.length,
            pagination,
            vehicles
        });
    } catch (error) {
        console.error('❌ Erreur getAllVehicles:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// @desc    Récupérer un véhicule par ID
// @route   GET /api/vehicles/:id
// @access  Public
exports.getVehicleById = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id)
            .populate('createdBy', 'name email phone');

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        // Ajouter les statistiques
        const vehicleWithStats = vehicle.toObject();
        vehicleWithStats.stats = vehicle.getStats();

        res.status(200).json({
            success: true,
            vehicle: vehicleWithStats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Créer un nouveau véhicule
// @route   POST /api/vehicles
// @access  Private/Admin/Agent
exports.createVehicle = async (req, res) => {
    try {
        // Ajouter l'utilisateur qui crée le véhicule
        req.body.createdBy = req.user.id;

        const vehicle = await Vehicle.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Véhicule créé avec succès',
            vehicle
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Mettre à jour un véhicule
// @route   PUT /api/vehicles/:id
// @access  Private/Admin/Agent
exports.updateVehicle = async (req, res) => {
    try {
        let vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        // Vérifier que l'utilisateur est admin ou a créé le véhicule
        if (req.user.role !== 'admin' && vehicle.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Non autorisé à modifier ce véhicule'
            });
        }

        vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            message: 'Véhicule mis à jour avec succès',
            vehicle
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Supprimer un véhicule
// @route   DELETE /api/vehicles/:id
// @access  Private/Admin
exports.deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        await vehicle.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Véhicule supprimé avec succès'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Rechercher des véhicules
// @route   GET /api/vehicles/search
// @access  Public
exports.searchVehicles = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Terme de recherche requis'
            });
        }

        const vehicles = await Vehicle.find({
            $or: [
                { make: new RegExp(q, 'i') },
                { model: new RegExp(q, 'i') },
                { description: new RegExp(q, 'i') },
                { keywords: new RegExp(q, 'i') }
            ]
        }).limit(20);

        res.status(200).json({
            success: true,
            count: vehicles.length,
            vehicles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Obtenir les statistiques des véhicules
// @route   GET /api/vehicles/stats/overview
// @access  Private/Admin
exports.getVehicleStats = async (req, res) => {
    try {
        const totalVehicles = await Vehicle.countDocuments();
        const availableVehicles = await Vehicle.countDocuments({ status: 'available' });
        const soldVehicles = await Vehicle.countDocuments({ status: 'sold' });

        // Prix moyen par marque
        const avgPriceByMake = await Vehicle.aggregate([
            { $group: { _id: '$make', avgPrice: { $avg: '$price' }, count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Véhicules par année
        const vehiclesByYear = await Vehicle.aggregate([
            { $group: { _id: '$year', count: { $sum: 1 } } },
            { $sort: { _id: -1 } },
            { $limit: 5 }
        ]);

        // Top marques
        const topMakes = await Vehicle.aggregate([
            { $group: { _id: '$make', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        res.status(200).json({
            success: true,
            stats: {
                totalVehicles,
                availableVehicles,
                soldVehicles,
                reservedVehicles: totalVehicles - availableVehicles - soldVehicles,
                avgPriceByMake,
                vehiclesByYear,
                topMakes
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Upload d'images pour véhicule
// @route   POST /api/vehicles/:id/images
// @access  Private/Admin/Agent
exports.uploadVehicleImages = async (req, res) => {
    try {
        // Note: Implémentez multer pour gérer l'upload de fichiers
        // Pour le moment, simulez l'upload
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        // Simuler des URLs d'images (dans la vraie app, utilisez Cloudinary/AWS S3)
        const mockImages = [
            {
                url: 'https://example.com/image1.jpg',
                alt: `${vehicle.make} ${vehicle.model} - Vue avant`,
                isMain: true
            },
            {
                url: 'https://example.com/image2.jpg',
                alt: `${vehicle.make} ${vehicle.model} - Vue arrière`,
                isMain: false
            }
        ];

        vehicle.images = mockImages;
        await vehicle.save();

        res.status(200).json({
            success: true,
            message: 'Images téléchargées avec succès',
            images: vehicle.images
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};