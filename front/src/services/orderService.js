import api from './api';

// Fonction pour récupérer les headers avec token
const getAuthHeaders = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.token ? { Authorization: `Bearer ${user.token}` } : {};
};

const orderService = {
    // Créer une intention de paiement Stripe
    createPaymentIntent: async (data) => {
        try {
            console.log('📝 Envoi des données pour payment intent:', data);
            const response = await api.post(
                '/orders/create-payment-intent',
                data,
                { headers: getAuthHeaders() }
            );
            console.log('✅ Réponse payment intent:', response.data);
            return response;
        } catch (error) {
            console.error('❌ Erreur création payment intent:', error.response?.data || error);
            throw error;
        }
    },

    // Créer une commande (pour virement bancaire ou création générale)
    createOrder: async (data) => {
        try {
            console.log('📝 Création commande:', data);
            const response = await api.post(
                '/orders',
                data,
                { headers: getAuthHeaders() }
            );
            console.log('✅ Réponse création commande:', response.data);
            return response;
        } catch (error) {
            console.error('❌ Erreur création commande:', error.response?.data || error);
            throw error;
        }
    },

    // Vérifier un paiement
    verifyPayment: async (sessionId) => {
        try {
            const response = await api.get(
                `/orders/verify-payment/${sessionId}`,
                { headers: getAuthHeaders() }
            );
            return response;
        } catch (error) {
            console.error('❌ Erreur vérification paiement:', error.response?.data || error);
            throw error;
        }
    },

    // Obtenir une commande par ID
    getOrder: async (orderId) => {
        try {
            const response = await api.get(
                `/orders/${orderId}`,
                { headers: getAuthHeaders() }
            );
            return response;
        } catch (error) {
            console.error('❌ Erreur récupération commande:', error.response?.data || error);
            throw error;
        }
    },

    // Obtenir toutes les commandes
    getOrders: async () => {
        try {
            const response = await api.get('/orders', { headers: getAuthHeaders() });
            return response;
        } catch (error) {
            console.error('❌ Erreur récupération commandes:', error.response?.data || error);
            throw error;
        }
    }
};

export default orderService;
