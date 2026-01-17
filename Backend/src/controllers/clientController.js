const Client = require('../models/Client');
const Vehicle = require('../models/Vehicle');

// @desc    Récupérer tous les clients
// @route   GET /api/clients
// @access  Private/Admin/Agent
exports.getAllClients = async (req, res) => {
    try {
        // Construction de la requête de filtrage
        let query = {};
        let sort = { createdAt: -1 };

        // Filtres
        if (req.query.status) query.status = req.query.status;
        if (req.query.city) query['address.city'] = new RegExp(req.query.city, 'i');
        if (req.query.minScore || req.query.maxScore) {
            query.clientScore = {};
            if (req.query.minScore) query.clientScore.$gte = Number(req.query.minScore);
            if (req.query.maxScore) query.clientScore.$lte = Number(req.query.maxScore);
        }

        // Recherche texte
        if (req.query.search) {
            query.$or = [
                { firstName: new RegExp(req.query.search, 'i') },
                { lastName: new RegExp(req.query.search, 'i') },
                { email: new RegExp(req.query.search, 'i') },
                { phone: new RegExp(req.query.search, 'i') }
            ];
        }

        // Tri
        if (req.query.sort) {
            const sortBy = req.query.sort.split(':');
            sort = { [sortBy[0]]: sortBy[1] === 'desc' ? -1 : 1 };
        }

        // Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;

        // Sélection des champs
        const selectFields = 'firstName lastName email phone address status clientScore lastContactDate createdAt';

        // Exécuter la requête
        const clients = await Client.find(query)
            .select(selectFields)
            .sort(sort)
            .skip(startIndex)
            .limit(limit)
            .populate('createdBy', 'name');

        const total = await Client.countDocuments(query);

        // Pagination response
        const pagination = {
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            total
        };

        res.status(200).json({
            success: true,
            count: clients.length,
            pagination,
            clients
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Récupérer un client par ID
// @route   GET /api/clients/:id
// @access  Private/Admin/Agent
exports.getClientById = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id)
            .populate('createdBy', 'name email')
            .populate('purchaseHistory.vehicle', 'make model year price')
            .populate('viewedVehicles.vehicle', 'make model year price images')
            .populate('savedVehicles', 'make model year price images status')
            .populate('notes.createdBy', 'name');

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        res.status(200).json({
            success: true,
            client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Créer un nouveau client
// @route   POST /api/clients
// @access  Private/Admin/Agent
exports.createClient = async (req, res) => {
    try {
        // Ajouter l'utilisateur qui crée le client
        req.body.createdBy = req.user.id;

        // Vérifier si l'email existe déjà
        const existingClient = await Client.findOne({ email: req.body.email });
        if (existingClient) {
            return res.status(400).json({
                success: false,
                message: 'Un client avec cet email existe déjà'
            });
        }

        const client = await Client.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Client créé avec succès',
            client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Mettre à jour un client
// @route   PUT /api/clients/:id
// @access  Private/Admin/Agent
exports.updateClient = async (req, res) => {
    try {
        let client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        // Vérifier l'unicité de l'email si modifié
        if (req.body.email && req.body.email !== client.email) {
            const existingClient = await Client.findOne({ email: req.body.email });
            if (existingClient) {
                return res.status(400).json({
                    success: false,
                    message: 'Un client avec cet email existe déjà'
                });
            }
        }

        client = await Client.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            message: 'Client mis à jour avec succès',
            client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Supprimer un client
// @route   DELETE /api/clients/:id
// @access  Private/Admin
exports.deleteClient = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        // Vérifier si le client a des achats
        if (client.purchaseHistory && client.purchaseHistory.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Impossible de supprimer un client avec des achats'
            });
        }

        await client.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Client supprimé avec succès'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Ajouter une note à un client
// @route   POST /api/clients/:id/notes
// @access  Private/Admin/Agent
exports.addClientNote = async (req, res) => {
    try {
        const { content, type } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'Le contenu de la note est requis'
            });
        }

        const client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        await client.addNote(content, req.user.id, type);

        res.status(200).json({
            success: true,
            message: 'Note ajoutée avec succès',
            notes: client.notes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Ajouter un véhicule à la liste des vus
// @route   POST /api/clients/:id/viewed-vehicle/:vehicleId
// @access  Private/Admin/Agent
exports.addViewedVehicle = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);
        const vehicle = await Vehicle.findById(req.params.vehicleId);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        await client.addViewedVehicle(req.params.vehicleId);

        res.status(200).json({
            success: true,
            message: 'Véhicule ajouté à l\'historique des vues',
            viewedVehicles: client.viewedVehicles.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Sauvegarder un véhicule pour un client
// @route   POST /api/clients/:id/save-vehicle/:vehicleId
// @access  Private/Admin/Agent
exports.saveVehicleForClient = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);
        const vehicle = await Vehicle.findById(req.params.vehicleId);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        // Vérifier si le véhicule est déjà sauvegardé
        if (client.savedVehicles.includes(req.params.vehicleId)) {
            return res.status(400).json({
                success: false,
                message: 'Véhicule déjà sauvegardé'
            });
        }

        client.savedVehicles.push(req.params.vehicleId);
        await client.save();

        res.status(200).json({
            success: true,
            message: 'Véhicule sauvegardé avec succès',
            savedVehicles: client.savedVehicles.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Obtenir les recommandations pour un client
// @route   GET /api/clients/:id/recommendations
// @access  Private/Admin/Agent
exports.getClientRecommendations = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        // Basé sur les préférences du client
        let query = { status: 'available' };

        // Utiliser les préférences du client pour filtrer
        if (client.preferences.preferredMake && client.preferences.preferredMake.length > 0) {
            query.make = { $in: client.preferences.preferredMake };
        }

        if (client.preferences.budgetMin || client.preferences.budgetMax) {
            query.price = {};
            if (client.preferences.budgetMin) query.price.$gte = client.preferences.budgetMin;
            if (client.preferences.budgetMax) query.price.$lte = client.preferences.budgetMax;
        }

        if (client.preferences.fuelTypePreference && client.preferences.fuelTypePreference.length > 0) {
            query.fuelType = { $in: client.preferences.fuelTypePreference };
        }

        if (client.preferences.maxMileage) {
            query.mileage = { $lte: client.preferences.maxMileage };
        }

        // Récupérer les véhicules recommandés
        const recommendedVehicles = await Vehicle.find(query)
            .limit(10)
            .select('make model year price mileage images condition');

        res.status(200).json({
            success: true,
            count: recommendedVehicles.length,
            recommendations: recommendedVehicles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Obtenir les statistiques des clients
// @route   GET /api/clients/stats/overview
// @access  Private/Admin
exports.getClientStats = async (req, res) => {
    try {
        // Nombre total de clients
        const totalClients = await Client.countDocuments();

        // Clients par statut
        const clientsByStatus = await Client.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Clients par ville
        const clientsByCity = await Client.aggregate([
            { $group: { _id: '$address.city', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Nouveaux clients ce mois-ci
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const newClientsThisMonth = await Client.countDocuments({
            createdAt: { $gte: startOfMonth }
        });

        // Clients par source
        const clientsBySource = await Client.aggregate([
            { $group: { _id: '$source', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Score client moyen
        const avgScoreResult = await Client.aggregate([
            { $group: { _id: null, avgScore: { $avg: '$clientScore' } } }
        ]);

        const avgClientScore = avgScoreResult.length > 0 ? avgScoreResult[0].avgScore : 0;

        res.status(200).json({
            success: true,
            stats: {
                totalClients,
                newClientsThisMonth,
                avgClientScore: Math.round(avgClientScore * 10) / 10,
                clientsByStatus,
                clientsByCity,
                clientsBySource
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Recherche avancée de clients
// @route   GET /api/clients/search/advanced
// @access  Private/Admin/Agent
exports.advancedClientSearch = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            city,
            status,
            minScore,
            maxScore,
            hasPurchaseHistory,
            hasSavedVehicles
        } = req.query;

        let query = {};

        // Construction de la requête
        if (name) {
            query.$or = [
                { firstName: new RegExp(name, 'i') },
                { lastName: new RegExp(name, 'i') }
            ];
        }

        if (email) query.email = new RegExp(email, 'i');
        if (phone) query.$or = [
            { phone: new RegExp(phone, 'i') },
            { secondaryPhone: new RegExp(phone, 'i') }
        ];
        if (city) query['address.city'] = new RegExp(city, 'i');
        if (status) query.status = status;

        if (minScore || maxScore) {
            query.clientScore = {};
            if (minScore) query.clientScore.$gte = Number(minScore);
            if (maxScore) query.clientScore.$lte = Number(maxScore);
        }

        if (hasPurchaseHistory === 'true') {
            query['purchaseHistory.0'] = { $exists: true };
        } else if (hasPurchaseHistory === 'false') {
            query['purchaseHistory.0'] = { $exists: false };
        }

        if (hasSavedVehicles === 'true') {
            query['savedVehicles.0'] = { $exists: true };
        } else if (hasSavedVehicles === 'false') {
            query['savedVehicles.0'] = { $exists: false };
        }

        const clients = await Client.find(query)
            .select('firstName lastName email phone address.city status clientScore lastContactDate')
            .limit(50)
            .sort({ clientScore: -1 });

        res.status(200).json({
            success: true,
            count: clients.length,
            clients
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};