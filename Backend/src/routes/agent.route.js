var express = require('express');
var router = express.Router();
var path = require('path');
const dotenv = require('dotenv');
var fetch = require('node-fetch');
var { Client } = require('@modelcontextprotocol/sdk/client/index.js');
var { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

dotenv.config();

/* ========================================= */
let mcpClient;
let availableTools = [];
let isInitialized = false;

async function initializeMCP() {
    if (isInitialized) return;

    try {
        mcpClient = new Client({
            name: 'ollama-mcp-client',
            version: '1.0.0'
        });

        const transport = new StdioClientTransport({
            command: 'node',
            args: [path.resolve(__dirname, '../../mcptools/index.js')],
            env: process.env
        });

        await mcpClient.connect(transport);

        const toolsList = await mcpClient.listTools();
        availableTools = toolsList.tools || [];

        console.error(`✅ MCP connecté – ${availableTools.length} outil(s)`);
        availableTools.forEach(t =>
            console.error(`  • ${t.name}: ${t.description}`)
        );

        isInitialized = true;
    } catch (error) {
        console.error('❌ Erreur MCP:', error);
        throw error;
    }
}

initializeMCP().catch(err => {
    console.error('❌ Impossible d\'initialiser MCP', err);
});

/* ========================================= */
async function executeToolViaMCP(toolName, args) {
    if (!isInitialized) {
        await initializeMCP();
    }

    console.error(`🔧 MCP call → ${toolName}`, JSON.stringify(args, null, 2));

    try {
        // ⚠️ IMPORTANT : Le SDK MCP attend les arguments dans un format spécifique
        const result = await mcpClient.callTool({
            name: toolName,
            arguments: args || {}  // Les arguments doivent être un objet simple
        });

        console.error('📤 MCP result:', JSON.stringify(result, null, 2));

        const text = result?.content?.find(c => c.type === 'text')?.text;

        if (!text) {
            console.error('⚠️ Pas de contenu texte dans la réponse MCP');
            return { error: 'Réponse MCP vide' };
        }

        try {
            return JSON.parse(text);
        } catch {
            return text;
        }
    } catch (error) {
        console.error('❌ Erreur executeToolViaMCP:', error.message);
        return { error: error.message };
    }
}

/* ========================================= */
async function callOllama(messages) {
    const res = await fetch('http://127.0.0.1:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: 'llama3.1',
            messages,
            stream: false,
            options: {
                temperature: 0.1
            }
        })
    });

    if (!res.ok) {
        throw new Error(`Ollama error: ${res.statusText}`);
    }

    const data = await res.json();
    return data.message.content;
}

/* ========================================= */
// Fonction pour extraire les appels d'outils du texte
function extractToolCalls(text) {
    const toolCalls = [];
    const lines = text.trim().split('\n');

    for (const line of lines) {
        try {
            // Nettoyer la ligne
            const cleanLine = line.trim();
            if (!cleanLine || cleanLine === '') continue;

            // Essayer de parser le JSON
            const parsed = JSON.parse(cleanLine);

            if (parsed.tool) {
                toolCalls.push(parsed);
            } else if (parsed.final) {
                return { final: parsed.final };
            }
        } catch (e) {
            // Ignorer les lignes non-JSON
            continue;
        }
    }

    return toolCalls.length > 0 ? toolCalls : null;
}

/* ========================================= */
router.post('/', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message manquant' });
    }

    if (!isInitialized) {
        try {
            await initializeMCP();
        } catch (error) {
            return res.status(503).json({
                error: 'MCP non disponible',
                details: error.message
            });
        }
    }

    const systemPrompt = `
Tu es un assistant IA spécialisé dans la gestion d'un système de vente de voitures d'occasion.

RÈGLES ABSOLUES :
1. Réponds UNIQUEMENT en JSON valide
2. UN outil par ligne
3. Format strict : { "tool": "nom", "arguments": {...} }
4. Pour réponse finale : { "final": "texte" }
5. JAMAIS de texte avant/après le JSON
6. JAMAIS de backticks markdown

OUTILS DISPONIBLES :
- getClientStats() : Statistiques clients
- getVehicleStats() : Statistiques véhicules
- searchClientsByName(name) : Chercher client
- getAllVehicles(filters) : Liste véhicules
- getVehiclesByMake(make) : Véhicules par marque
- getVehiclesByPriceRange(minPrice, maxPrice) : Par prix
- getClientById(clientId) : Détails client
- getVehicleById(vehicleId) : Détails véhicule

EXEMPLES :

User: "Donne statistiques clients et véhicules"
Assistant:
{ "tool": "getClientStats", "arguments": {} }
{ "tool": "getVehicleStats", "arguments": {} }

User: "Cherche client Hassan"
Assistant:
{ "tool": "searchClientsByName", "arguments": { "name": "Hassan" } }

User: "Bonjour"
Assistant:
{ "final": "Bonjour ! Comment puis-je vous aider ?" }

IMPORTANT : 
- Si plusieurs outils nécessaires, chacun sur sa ligne
- Attend les résultats avant de répondre
- Synthétise les résultats clairement
`.trim();

    let messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
    ];

    let history = [];
    let turns = 0;
    const MAX_TURNS = 10;

    try {
        while (turns < MAX_TURNS) {
            turns++;
            console.error(`\n🔄 Tour ${turns}`);

            const raw = await callOllama(messages);
            console.error('🧠 Ollama réponse:', raw);

            // Extraire les appels d'outils
            const extracted = extractToolCalls(raw);

            // Cas 1 : Réponse finale
            if (extracted && extracted.final) {
                return res.json({
                    success: true,
                    message: extracted.final,
                    turns,
                    toolsCalled: history
                });
            }

            // Cas 2 : Appels d'outils
            if (Array.isArray(extracted) && extracted.length > 0) {
                console.error(`📦 ${extracted.length} outil(s) détecté(s)`);

                // Exécuter tous les outils
                const toolResults = [];
                for (const toolCall of extracted) {
                    try {
                        const result = await executeToolViaMCP(
                            toolCall.tool,
                            toolCall.arguments || {}
                        );

                        toolResults.push({
                            tool: toolCall.tool,
                            args: toolCall.arguments,
                            result: result
                        });

                        history.push({
                            tool: toolCall.tool,
                            args: toolCall.arguments,
                            result: result
                        });
                    } catch (error) {
                        console.error(`❌ Erreur outil ${toolCall.tool}:`, error.message);
                        toolResults.push({
                            tool: toolCall.tool,
                            args: toolCall.arguments,
                            error: error.message
                        });
                    }
                }

                // Ajouter à l'historique de conversation
                messages.push({
                    role: 'assistant',
                    content: raw
                });

                messages.push({
                    role: 'user',
                    content: `Résultats des outils:\n${JSON.stringify(toolResults, null, 2)}\n\nMaintenant, réponds à l'utilisateur avec { "final": "ta réponse complète et détaillée" }`
                });

                continue;
            }

            // Cas 3 : Réponse non structurée (fallback)
            console.error('⚠️ Réponse non structurée, retour direct');
            return res.json({
                success: true,
                message: raw,
                turns,
                toolsCalled: history
            });
        }

        return res.status(500).json({
            error: 'Limite de tours atteinte',
            toolsCalled: history
        });

    } catch (err) {
        console.error('❌ Erreur:', err);
        res.status(500).json({
            error: 'Erreur serveur',
            message: err.message
        });
    }
});

module.exports = router;