const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const axios = require("axios");

const BASE_URL = "http://localhost:5000/api";

// ⚠️ TOKEN D'AUTHENTIFICATION - À configurer
const AUTH_TOKEN = process.env.MCP_AUTH_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NThmMGI1NmFjYjM4ODliMjQzZGRlMSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2NzQzNzkxOSwiZXhwIjoxNzcwMDI5OTE5fQ.BcGLCmwhKNC9PvPTp0KgJvkFmWHO0rRPEx_zsep9cws";

// Configuration axios avec authentification
const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Authorization': `Bearer ${AUTH_TOKEN}`,
        'Content-Type': 'application/json'
    }
});

// ✅ FONCTION UTILITAIRE : Convertir en nombre de manière sûre
function safeNumber(value) {
    if (value === null || value === undefined || value === '') return null;
    const num = typeof value === 'string' ? parseFloat(value) : Number(value);
    return isNaN(num) ? null : num;
}

// Initialisation du Serveur MCP
const server = new McpServer({
    name: "automobile-gestion-server",
    version: "1.0.0",
});

// ============================================
// OUTILS CLIENT (9 outils)
// ============================================

server.tool(
    "getAllClients",
    "Récupère tous les clients avec filtres optionnels",
    {
        status: { type: "string", description: "Filtrer par statut (active, inactive, lead)", required: false },
        city: { type: "string", description: "Filtrer par ville", required: false },
        search: { type: "string", description: "Recherche par nom, email ou téléphone", required: false },
        page: { type: "number", description: "Numéro de page", required: false },
        limit: { type: "number", description: "Nombre de résultats par page", required: false }
    },
    async (args) => {
        try {
            const params = new URLSearchParams();
            if (args.status) params.append('status', args.status);
            if (args.city) params.append('city', args.city);
            if (args.search) params.append('search', args.search);
            if (args.page) params.append('page', args.page);
            if (args.limit) params.append('limit', args.limit);

            const response = await api.get(`/clients?${params}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getClientById",
    "Récupère les détails d'un client spécifique par son ID",
    {
        clientId: { type: "string", description: "ID du client", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/clients/${args.clientId}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "searchClientsByName",
    "Recherche des clients par prénom ou nom",
    {
        name: { type: "string", description: "Nom ou prénom à rechercher", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/clients?search=${args.name}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getClientRecommendations",
    "Obtient les recommandations de véhicules pour un client",
    {
        clientId: { type: "string", description: "ID du client", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/clients/${args.clientId}/recommendations`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getClientStats",
    "Obtient les statistiques générales des clients",
    {},
    async () => {
        try {
            const response = await api.get(`/clients/stats/overview`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "advancedClientSearch",
    "Recherche avancée de clients avec plusieurs critères",
    {
        name: { type: "string", description: "Nom du client", required: false },
        email: { type: "string", description: "Email du client", required: false },
        phone: { type: "string", description: "Téléphone du client", required: false },
        city: { type: "string", description: "Ville du client", required: false },
        status: { type: "string", description: "Statut du client", required: false },
        minScore: { type: "number", description: "Score minimum", required: false },
        maxScore: { type: "number", description: "Score maximum", required: false }
    },
    async (args) => {
        try {
            const params = new URLSearchParams();
            Object.keys(args).forEach(key => {
                if (args[key] !== undefined) params.append(key, args[key]);
            });

            const response = await api.get(`/clients/search/advanced?${params}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getClientsByStatus",
    "Récupère les clients filtrés par statut",
    {
        status: { type: "string", description: "Statut: active, inactive, lead", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/clients?status=${args.status}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getClientsByCity",
    "Récupère les clients d'une ville spécifique",
    {
        city: { type: "string", description: "Nom de la ville", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/clients?city=${args.city}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getHighScoreClients",
    "Récupère les clients avec un score élevé",
    {
        minScore: { type: "number", description: "Score minimum (ex: 70)", required: false }
    },
    async (args) => {
        try {
            const minScore = args.minScore || 70;
            const response = await api.get(`/clients?minScore=${minScore}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

// ============================================
// OUTILS VÉHICULE (10 outils)
// ============================================

server.tool(
    "getAllVehicles",
    "Récupère tous les véhicules avec filtres optionnels",
    {
        make: { type: "string", description: "Marque du véhicule", required: false },
        model: { type: "string", description: "Modèle du véhicule", required: false },
        minPrice: { type: "number", description: "Prix minimum", required: false },
        maxPrice: { type: "number", description: "Prix maximum", required: false },
        minYear: { type: "number", description: "Année minimum", required: false },
        maxYear: { type: "number", description: "Année maximum", required: false },
        status: { type: "string", description: "Statut: available, sold, reserved", required: false },
        page: { type: "number", description: "Numéro de page", required: false },
        limit: { type: "number", description: "Nombre de résultats", required: false }
    },
    async (args) => {
        try {
            const params = new URLSearchParams();

            // Strings
            if (args.make) params.append('make', args.make);
            if (args.model) params.append('model', args.model);
            if (args.status) params.append('status', args.status);

            // Numbers - conversion sécurisée
            const minPrice = safeNumber(args.minPrice);
            const maxPrice = safeNumber(args.maxPrice);
            const minYear = safeNumber(args.minYear);
            const maxYear = safeNumber(args.maxYear);
            const page = safeNumber(args.page);
            const limit = safeNumber(args.limit);

            if (minPrice !== null) params.append('minPrice', minPrice);
            if (maxPrice !== null) params.append('maxPrice', maxPrice);
            if (minYear !== null) params.append('minYear', minYear);
            if (maxYear !== null) params.append('maxYear', maxYear);
            if (page !== null) params.append('page', page);
            if (limit !== null) params.append('limit', limit);

            console.error('🔍 getAllVehicles - Params:', Object.fromEntries(params));

            const response = await api.get(`/vehicles?${params}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getVehicleById",
    "Récupère les détails d'un véhicule par son ID",
    {
        vehicleId: { type: "string", description: "ID du véhicule", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/vehicles/${args.vehicleId}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "searchVehicles",
    "Recherche de véhicules par mot-clé",
    {
        query: { type: "string", description: "Terme de recherche", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/vehicles/search?q=${args.query}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getVehicleStats",
    "Obtient les statistiques des véhicules",
    {},
    async () => {
        try {
            const response = await api.get(`/vehicles/stats/overview`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getAvailableVehicles",
    "Récupère uniquement les véhicules disponibles",
    {
        limit: { type: "number", description: "Nombre de résultats", required: false }
    },
    async (args) => {
        try {
            const limit = args.limit || 20;
            const response = await api.get(`/vehicles?status=available&limit=${limit}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getVehiclesByMake",
    "Récupère les véhicules d'une marque spécifique",
    {
        make: { type: "string", description: "Marque du véhicule (ex: Toyota, BMW)", required: true }
    },
    async (args) => {
        try {
            const response = await api.get(`/vehicles?make=${args.make}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getVehiclesByPriceRange",
    "Récupère les véhicules dans une fourchette de prix",
    {
        minPrice: { type: "number", description: "Prix minimum", required: true },
        maxPrice: { type: "number", description: "Prix maximum", required: true }
    },
    async (args) => {
        try {
            // 🔍 Debug complet pour voir ce qui est reçu
            console.error('🔍 FULL args object:', JSON.stringify(args, null, 2));
            console.error('🔍 args.minPrice:', args.minPrice);
            console.error('🔍 args.maxPrice:', args.maxPrice);
            console.error('🔍 typeof minPrice:', typeof args.minPrice);
            console.error('🔍 typeof maxPrice:', typeof args.maxPrice);

            // Extraire les vraies valeurs (le SDK peut les mettre ailleurs)
            let minPrice = args.minPrice;
            let maxPrice = args.maxPrice;

            // Si les valeurs ne sont pas directement accessibles, chercher dans l'objet
            if (minPrice === undefined || maxPrice === undefined) {
                console.error('⚠️ Arguments non trouvés directement, recherche...');
                // Le SDK peut nester les arguments
                if (args.arguments) {
                    minPrice = args.arguments.minPrice;
                    maxPrice = args.arguments.maxPrice;
                }
            }

            // Conversion sécurisée
            minPrice = safeNumber(minPrice);
            maxPrice = safeNumber(maxPrice);

            console.error('✅ Prix finaux:', { minPrice, maxPrice });

            if (minPrice === null || maxPrice === null) {
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({
                            error: "Prix invalides",
                            received: args,
                            debug: {
                                minPriceRaw: args.minPrice,
                                maxPriceRaw: args.maxPrice,
                                types: {
                                    min: typeof args.minPrice,
                                    max: typeof args.maxPrice
                                }
                            }
                        })
                    }]
                };
            }

            const response = await api.get(`/vehicles?minPrice=${minPrice}&maxPrice=${maxPrice}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            console.error('❌ getVehiclesByPriceRange error:', error.message);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getVehiclesByYear",
    "Récupère les véhicules d'une année spécifique ou dans une plage",
    {
        minYear: { type: "number", description: "Année minimum", required: false },
        maxYear: { type: "number", description: "Année maximum", required: false },
        year: { type: "number", description: "Année exacte", required: false }
    },
    async (args) => {
        try {
            const params = new URLSearchParams();
            if (args.year) {
                params.append('minYear', args.year);
                params.append('maxYear', args.year);
            } else {
                if (args.minYear) params.append('minYear', args.minYear);
                if (args.maxYear) params.append('maxYear', args.maxYear);
            }

            const response = await api.get(`/vehicles?${params}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getRecentVehicles",
    "Récupère les véhicules récemment ajoutés",
    {
        limit: { type: "number", description: "Nombre de résultats", required: false }
    },
    async (args) => {
        try {
            const limit = args.limit || 10;
            const response = await api.get(`/vehicles?limit=${limit}&sort=createdAt:desc`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

server.tool(
    "getLowMileageVehicles",
    "Récupère les véhicules avec un faible kilométrage",
    {
        maxMileage: { type: "number", description: "Kilométrage maximum (ex: 50000)", required: false }
    },
    async (args) => {
        try {
            const maxMileage = args.maxMileage || 50000;
            const response = await api.get(`/vehicles?maxMileage=${maxMileage}`);
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(response.data, null, 2)
                }]
            };
        } catch (error) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({
                        error: error.response?.data?.message || error.message,
                        status: error.response?.status
                    })
                }]
            };
        }
    }
);

// Démarrage du serveur MCP
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('✅ MCP Server démarré - 19 outils disponibles');
    console.error(`🔑 Auth Token: ${AUTH_TOKEN ? 'Configuré' : '⚠️ NON CONFIGURÉ'}`);
}

main().catch(error => {
    console.error('❌ Erreur démarrage MCP:', error);
    process.exit(1);
});