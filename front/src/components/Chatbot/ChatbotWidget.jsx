import { useState, useRef, useEffect } from 'react';
import {
    ChatBubbleLeftRightIcon,
    XMarkIcon,
    PaperAirplaneIcon,
    SparklesIcon,
    UserIcon,
    TrashIcon,
    CommandLineIcon,
    ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const ChatbotWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "🤖 **Assistant AutoMarket IA**\n\nEn attente de connexion au backend...",
            timestamp: new Date()
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [backendUrl, setBackendUrl] = useState('http://localhost:5000');
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Fonction pour tester différentes combinaisons d'URLs
    const findCorrectEndpoint = async () => {
        const baseUrl = backendUrl;
        const endpoints = [
            '/api/api/llm',  // Essayer d'abord cette combinaison (double /api)
            '/api/llm',      // Puis simple /api
            '/llm',          // Direct
            '/chat/api/llm', // Autre combinaison possible
            '/chat/llm'      // Encore une autre
        ];

        for (const endpoint of endpoints) {
            const testUrl = `${baseUrl}${endpoint}`;
            console.log('Test URL:', testUrl);

            try {
                const response = await fetch(testUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: 'ping' })
                });

                if (response.ok) {
                    console.log('✅ Endpoint trouvé:', testUrl);
                    return testUrl;
                }
            } catch (error) {
                console.log('❌ Échec:', testUrl);
                continue;
            }
        }
        return null;
    };

    const sendMessage = async (e) => {
        if (e) e.preventDefault();

        if (!inputMessage.trim() || isLoading) return;

        // Message utilisateur
        const userMessage = {
            role: 'user',
            content: inputMessage,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsLoading(true);

        try {
            // ESSAYE D'ABORD LA COMBINAISON LA PLUS PROBABLE
            let apiUrl = `${backendUrl}/api/api/llm`;

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    message: inputMessage,
                    context: 'vehicle_sales',
                    timestamp: new Date().toISOString()
                })
            });

            console.log('URL appelée:', apiUrl);
            console.log('Status:', response.status);

            // Si 404, essaie une autre URL
            if (response.status === 404) {
                const altResponse = await fetch(`${backendUrl}/api/llm`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: inputMessage })
                });

                if (altResponse.ok) {
                    apiUrl = `${backendUrl}/api/llm`;
                    const data = await altResponse.json();
                    handleResponse(data, apiUrl);
                    return;
                }
                throw new Error('Endpoint non trouvé');
            }

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            handleResponse(data, apiUrl);

        } catch (error) {
            console.error('Erreur détaillée:', error);

            const errorMessage = {
                role: 'assistant',
                content: `❌ **Erreur de connexion**\n\nDétails : ${error.message}\n\n**URLs testées :**\n• http://localhost:5000/api/api/llm\n• http://localhost:5000/api/llm\n\n**Vérifiez :**\n1. Backend démarré sur port 5000\n2. Route backend correcte\n3. CORS configuré`,
                timestamp: new Date(),
                isError: true
            };

            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResponse = (data, apiUrl) => {
        console.log('Données reçues de', apiUrl, ':', data);

        const assistantMessage = {
            role: 'assistant',
            content: data.response || data.message || data.answer ||
                data.reply || "✅ Réponse reçue (formattage à ajuster)",
            timestamp: new Date(),
            toolsUsed: data.tools_used || data.toolsUsed || data.tools || [],
            data: data.data || data.result,
            apiUrl: apiUrl // Pour debug
        };

        setMessages(prev => [...prev, assistantMessage]);
    };

    const handleQuickQuestion = (question) => {
        setInputMessage(question);
        setTimeout(() => {
            const fakeEvent = { preventDefault: () => {} };
            sendMessage(fakeEvent);
        }, 50);
    };

    const testConnection = async () => {
        setIsLoading(true);
        const testMsg = {
            role: 'assistant',
            content: "🔍 **Test de connexion en cours...**\n\nJe teste les endpoints possibles :",
            timestamp: new Date()
        };
        setMessages(prev => [...prev, testMsg]);

        const endpoints = [
            { url: '/api/api/llm', desc: 'Double /api' },
            { url: '/api/llm', desc: 'Simple /api' },
            { url: '/llm', desc: 'Direct' }
        ];

        for (const endpoint of endpoints) {
            const fullUrl = `${backendUrl}${endpoint.url}`;
            try {
                const response = await fetch(fullUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: 'test' })
                });

                const resultMsg = {
                    role: 'assistant',
                    content: response.ok ?
                        `✅ **${endpoint.desc}** : ${fullUrl}\nStatus: ${response.status}` :
                        `❌ **${endpoint.desc}** : ${fullUrl}\nStatus: ${response.status}`,
                    timestamp: new Date(),
                    isError: !response.ok
                };
                setMessages(prev => [...prev, resultMsg]);

                if (response.ok) break;

            } catch (error) {
                const errorMsg = {
                    role: 'assistant',
                    content: `❌ **${endpoint.desc}** : ${fullUrl}\nErreur: ${error.message}`,
                    timestamp: new Date(),
                    isError: true
                };
                setMessages(prev => [...prev, errorMsg]);
            }
        }
        setIsLoading(false);
    };

    const quickQuestions = [
        "Test connexion",
        "Liste clients",
        "Statistiques véhicules",
        "Véhicules disponibles"
    ];

    return (
        <>
            {/* Bouton flottant */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full p-4 shadow-xl hover:shadow-2xl transition-all duration-300 z-[100]"
                >
                    <ChatBubbleLeftRightIcon className="h-6 w-6" />
                </button>
            )}

            {/* Fenêtre chatbot */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl z-[100] flex flex-col overflow-hidden border border-gray-300">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center space-x-3">
                                <SparklesIcon className="h-7 w-7" />
                                <div>
                                    <h3 className="font-bold text-lg">Assistant IA</h3>
                                    <p className="text-xs text-purple-100">AutoMarket - MCP Tools</p>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                <button
                                    onClick={testConnection}
                                    className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full"
                                    title="Tester la connexion"
                                >
                                    Test
                                </button>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="hover:bg-white/20 rounded-full p-1"
                                >
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>
                        </div>

                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                                    msg.role === 'user'
                                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                                        : msg.isError
                                            ? 'bg-red-50 text-red-800 border border-red-200'
                                            : 'bg-white text-gray-800 border border-gray-200'
                                }`}>
                                    {msg.role === 'assistant' && msg.isError && (
                                        <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mb-2" />
                                    )}
                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>

                                    {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                                        <div className="mt-2 pt-2 border-t border-gray-200">
                                            <div className="flex flex-wrap gap-1">
                                                {msg.toolsUsed.map((tool, i) => (
                                                    <span key={i} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                                        {tool}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {msg.apiUrl && (
                                        <div className="mt-1">
                                            <code className="text-xs text-gray-500">via {msg.apiUrl}</code>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white rounded-2xl px-4 py-3 border border-gray-200">
                                    <div className="flex items-center space-x-2">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                        </div>
                                        <span className="text-sm text-gray-600">Connexion...</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-white border-t border-gray-200">
                        <form onSubmit={sendMessage} className="flex gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                placeholder="Message pour l'IA..."
                                className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                                disabled={isLoading}
                            />
                            <button
                                type="submit"
                                disabled={!inputMessage.trim() || isLoading}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full p-3 hover:shadow-lg disabled:opacity-50"
                            >
                                <PaperAirplaneIcon className="h-5 w-5" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatbotWidget;