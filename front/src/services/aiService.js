import api from './api';

export const aiService = {
    // Chat avec l'IA
    chat: (message) => api.post('/llm', { message }),

  };