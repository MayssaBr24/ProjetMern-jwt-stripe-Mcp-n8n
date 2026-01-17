import { google } from 'googleapis';
import path from 'path';

const SPREADSHEET_ID = '1FBz83-ybn5WqIgooHCQnNwnT4nK2ZOVT5DiePeqFfE8';

// On définit l'authentification en pointant vers le fichier JSON
const auth = new google.auth.GoogleAuth({
    // C'est ici qu'on "appelle" le fichier téléchargé
    keyFile: path.join(process.cwd(), 'google-credentials.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

export const googleSheetsService = {
    appendCustomerRow: async (customerData) => {
        // Cette ligne crée la connexion officielle
        const client = await auth.getClient();
        const sheets = google.sheets({ version: 'v4', auth: client });

        const values = [[
            customerData.email,
            customerData.firstName,
            customerData.city,
            customerData.interest,
            'EN ATTENTE'
        ]];

        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'A1', // Google trouvera automatiquement la fin du tableau
            valueInputOption: 'USER_ENTERED',
            insertDataOption: 'INSERT_ROWS', // Force l'ajout d'une nouvelle ligne
            resource: { values },
        });
    }
};