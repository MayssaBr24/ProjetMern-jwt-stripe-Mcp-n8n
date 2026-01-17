// 1️⃣ Imports des modules (On remplace require par import)
import 'dotenv/config'; // Charge dotenv automatiquement
import 'colors';
import express from 'express';
import cors from 'cors';
import path from 'path';

// 2️⃣ Import de ta connexion DB et de tes routes
import connectDB from './config/database.js'; // N'oublie pas le .js !
import authRoutes from './routes/authRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import llmRouter from './routes/agent.route.js';
import marketingRoutes from './routes/marketingRoutes.js';

// 3️⃣ Initialisation
const app = express();
const PORT = process.env.PORT || 5000;

// 4️⃣ Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 5️⃣ Routes (On utilise les variables importées)
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/llm', llmRouter);
app.use('/api/marketing', marketingRoutes);

app.get('/', (req, res) => {
    res.json({
        message: "API de gestion des voitures d'occasion",
        version: '1.0.0'
    });
});

// 6️⃣ Gestion des erreurs 404
app.use('*', (req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} non trouvée` });
});

// 7️⃣ Middleware global pour les erreurs
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Erreur serveur',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// 8️⃣ Connexion et Démarrage
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`✅ Express server running on port ${PORT}`.green.bold);
        console.log(`📁 NODE_ENV: ${process.env.NODE_ENV}`.blue);
    });
}).catch(err => {
    console.error('❌ Impossible de connecter MongoDB:', err.message.red);
    process.exit(1);
});

// 9️⃣ Gestion des promesses non gérées
process.on('unhandledRejection', (err) => {
    console.log(`❌ Erreur: ${err.message}`.red);
    process.exit(1);
});