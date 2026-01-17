import { googleSheetsService } from '../utils/googleSheetsService.js';

export const launchAiCampaign = async (req, res) => {
    try {
        const { email, firstName, city, interest } = req.body;

        // Validation simple
        if (!email || !firstName) {
            return res.status(400).json({
                success: false,
                message: "L'email et le prénom sont obligatoires."
            });
        }

        // On envoie les données vers Google Sheets
        await googleSheetsService.appendCustomerRow({
            email,
            firstName,
            city: city || 'Non précisé',
            interest: interest || 'Véhicules'
        });

        res.status(200).json({
            success: true,
            message: "Campagne lancée ! Le client a été ajouté au Google Sheet."
        });
    } catch (error) {
        console.error("Erreur Marketing Controller:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de l'envoi au service marketing.",
            error: error.message
        });
    }
};