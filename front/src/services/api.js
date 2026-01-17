// src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor pour ajouter le token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor pour gérer les erreurs
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);


export const llmService = {


    // Raccourcis spécifiques pour les outils MCP
    getAllClients: () =>
        api.post('/api/llm', {
            message: "Montre-moi tous les clients avec leurs informations",
            toolHint: "getAllClients"
        }),

    searchClients: (name) =>
        api.post('/api/llm', {
            message: `Recherche les clients nommés ${name}`,
            toolHint: "searchClientsByName"
        }),

    getVehicleStats: () =>
        api.post('/api/llm', {
            message: "Donne-moi les statistiques des véhicules",
            toolHint: "getVehicleStats"
        }),

    getClientStats: () =>
        api.post('/api/llm', {
            message: "Donne-moi les statistiques des clients",
            toolHint: "getClientStats"
        }),

    searchVehicles: (query) =>
        api.post('/api/llm', {
            message: `Recherche des véhicules : ${query}`,
            toolHint: "searchVehicles"
        }),

    getVehiclesByPrice: (min, max) =>
        api.post('/api/llm', {
            message: `Trouve les véhicules entre ${min}€ et ${max}€`,
            toolHint: "getVehiclesByPriceRange"
        }),

    getAvailableVehicles: () =>
        api.post('/api/llm', {
            message: "Montre-moi les véhicules disponibles",
            toolHint: "getAvailableVehicles"
        }),

    // Pour les recommandations
    getRecommendations: (userId) =>
        api.post('/api/llm', {
            message: "Donne-moi des recommandations de véhicules personnalisées",
            userId,
            toolHint: "getClientRecommendations"
        })
};

export const vehicleService = {
    getAll: (params) => api.get('/vehicles', { params }),
    getById: (id) => api.get(`/vehicles/${id}`),
    create: (data) => api.post('/vehicles', data), // Envoie du JSON simple
    update: (id, data) => api.put(`/vehicles/${id}`, data),
    delete: (id) => api.delete(`/vehicles/${id}`),
    getStats: () => api.get('/vehicles/stats/overview'),
};

// Services d'authentification
export const authService = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (userData) => api.post('/auth/register', userData),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data),
};



// Services pour le panier
export const cartService = {
    getCart: () => api.get('/cart'),
    addToCart: (data) => api.post('/cart/items', data),
    updateCartItem: (itemId, data) => api.put(`/cart/items/${itemId}`, data),
    removeFromCart: (itemId) => api.delete(`/cart/items/${itemId}`),
    clearCart: () => api.delete('/cart'),
    applyCoupon: (data) => api.post('/cart/coupon', data),
    removeCoupon: () => api.delete('/cart/coupon'),
};

// Services pour les commandes
export const orderService = {
    getAll: () => api.get('/orders'),
    getById: (id) => api.get(`/orders/${id}`),
    create: (data) => api.post('/orders', data), // Pour créer la commande
    createPaymentIntent: (data) => api.post('/orders/create-payment-intent', data), // Pour Stripe
    verifyPayment: (sessionId) => api.get(`/orders/verify-payment/${sessionId}`), // Vérifier paiement
};
// src/services/api.js

export const clientService = {
    getAll: (params) => api.get('/clients', { params }),
    getById: (id) => api.get(`/clients/${id}`),
    getStats: () => api.get('/clients/stats/overview'),
    create: (data) => api.post('/clients', data),
    update: (id, data) => api.put(`/clients/${id}`, data),
    delete: (id) => api.delete(`/clients/${id}`),
    addNote: (id, note) => api.post(`/clients/${id}/notes`, note),
};

// Services pour le dashboard
export const dashboardService = {
    getRecentVehicles: (limit = 5) => api.get('/vehicles', { params: { limit, sort: '-createdAt' } }),
    getClientRecommendations: (clientId) => api.get(`/clients/${clientId}/recommendations`),
};

export default api;