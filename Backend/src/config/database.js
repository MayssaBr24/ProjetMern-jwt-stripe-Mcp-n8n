const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`✅ MongoDB connecté: ${conn.connection.host}`.cyan.underline);

        // Gestion des erreurs de connexion
        mongoose.connection.on('error', err => {
            console.error(`❌ Erreur MongoDB: ${err.message}`.red);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('⚠️  MongoDB déconnecté'.yellow);
        });

        // Gestion de la déconnexion propre
        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('👋 MongoDB déconnecté à cause de l\'arrêt de l\'application');
            process.exit(0);
        });

    } catch (error) {
        console.error(`❌ Erreur: ${error.message}`.red);
        process.exit(1);
    }
};

module.exports = connectDB;