// src/pages/admin/Marketing.jsx
import React, { useState, useEffect } from 'react';
import { clientService } from '../../services/api'; // Utilisez le même service que UserManagement
import {
    UserGroupIcon,
    SparklesIcon,
    EnvelopeIcon,
    ChartBarIcon,
    PaperAirplaneIcon,
    ChatBubbleLeftRightIcon,
    ArrowPathIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import axios from 'axios';

const Marketing = () => {
    const [generating, setGenerating] = useState(false);
    const [aiMessage, setAiMessage] = useState('');
    const [clients, setClients] = useState([]);
    const [selectedClient, setSelectedClient] = useState('');
    const [loadingClients, setLoadingClients] = useState(true);
    const [campaignStats, setCampaignStats] = useState({
        totalCampaigns: 0,
        activeCampaigns: 0,
        successRate: 0
    });

    // Charger les clients au démarrage
    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            setLoadingClients(true);

            // Utilisez la même méthode que UserManagement.jsx
            const response = await clientService.getAll({ search: '' });

            console.log('Clients API Response:', response);

            // S'adapte à différentes structures de réponse
            let clientsData = [];

            if (Array.isArray(response.data)) {
                clientsData = response.data;
            } else if (response.data && Array.isArray(response.data.clients)) {
                clientsData = response.data.clients;
            } else if (response.data && Array.isArray(response.data.data)) {
                clientsData = response.data.data;
            } else if (response.data && Array.isArray(response.data)) {
                clientsData = response.data;
            }

            // Formatage des données client
            const formattedClients = clientsData.map(client => {
                console.log('Client raw data:', client); // Debug

                return {
                    _id: client._id || client.id,
                    firstName: client.firstName || '',
                    lastName: client.lastName || '',
                    email: client.email || '',
                    phone: client.phone || '',
                    city: client.address?.city || client.city || client.location?.city || '',
                    status: client.status || 'prospect',
                    // Garder d'autres données utiles
                    address: client.address || {},
                    preferences: client.preferences || {},
                    createdAt: client.createdAt
                };
            });

            setClients(formattedClients);
            console.log(`Loaded ${formattedClients.length} clients`);

            // Mettre à jour les statistiques
            updateCampaignStats(formattedClients);

        } catch (error) {
            console.error("Erreur détaillée chargement clients:", error);

            // Message d'erreur informatif
            let errorMessage = 'Erreur chargement des clients';
            if (error.response) {
                errorMessage = `Erreur ${error.response.status}: ${error.response.data?.message || 'Serveur non disponible'}`;
            } else if (error.request) {
                errorMessage = 'Serveur non accessible. Vérifiez que le backend est en marche sur http://localhost:5000';
            }

            toast.error(errorMessage);
            setClients([]);
        } finally {
            setLoadingClients(false);
        }
    };

    const updateCampaignStats = (clientsList) => {
        const activeClients = clientsList.filter(c => c.status === 'active').length;
        const prospectClients = clientsList.filter(c => c.status === 'prospect').length;

        setCampaignStats({
            totalCampaigns: clientsList.length,
            activeCampaigns: activeClients + prospectClients,
            successRate: clientsList.length > 0 ? Math.round((activeClients / clientsList.length) * 100) : 0
        });
    };

    // Rafraîchir la liste des clients
    const refreshClients = async () => {
        toast.loading('Actualisation en cours...');
        await fetchClients();
        toast.dismiss();
        toast.success('Liste actualisée');
    };

    // Lancer une campagne marketing
    const handleLaunchCampaign = async () => {
        if (!selectedClient) {
            toast.error("Veuillez sélectionner un client");
            return;
        }

        const client = clients.find(c => c._id === selectedClient);
        if (!client) {
            toast.error("Client introuvable");
            return;
        }

        try {
            setGenerating(true);
            toast.loading('Lancement de la campagne...');

            // Préparer les données pour la campagne
            const campaignData = {
                email: client.email,
                firstName: client.firstName,
                lastName: client.lastName,
                city: client.city,
                phone: client.phone,
                clientId: client._id,
                campaignType: 'automated_email',
                targetAudience: client.status,
                timestamp: new Date().toISOString()
            };

            // Envoyer la requête au backend
            const response = await axios.post('http://localhost:5000/api/marketing/launch', campaignData, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            toast.dismiss();

            if (response.data.success) {
                toast.success(`Campagne lancée pour ${client.firstName} ${client.lastName}`);

                // Mettre à jour les stats
                setCampaignStats(prev => ({
                    ...prev,
                    totalCampaigns: prev.totalCampaigns + 1
                }));
            } else {
                toast.error(response.data.message || 'Erreur lors du lancement');
            }

        } catch (error) {
            toast.dismiss();
            console.error('Erreur détaillée campagne:', error);

            let errorMessage = 'Erreur lors de l\'envoi de la campagne';
            if (error.response?.data?.error) {
                errorMessage = error.response.data.error;
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message.includes('Network Error')) {
                errorMessage = 'Serveur non accessible. Vérifiez votre connexion.';
            }

            toast.error(errorMessage);
        } finally {
            setGenerating(false);
        }
    };

    // Fonction pour tester l'API marketing
    const testMarketingAPI = async () => {
        try {
            toast.loading('Test de l\'API Marketing...');
            const response = await axios.get('http://localhost:5000/api/marketing/test');
            toast.dismiss();
            toast.success(`API Marketing: ${response.data.message || 'Connectée'}`);
        } catch (error) {
            toast.dismiss();
            toast.error('API Marketing non disponible');
        }
    };

    // Si chargement en cours
    if (loadingClients) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-4">
                <div className="text-center max-w-md">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-indigo-600 mx-auto"></div>
                        <SparklesIcon className="h-10 w-10 text-yellow-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                    </div>
                    <h2 className="mt-6 text-xl font-bold text-gray-800">Chargement des données marketing</h2>
                    <p className="mt-2 text-gray-600">Récupération de votre liste de clients...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
            {/* Header avec statistiques */}
            <div className="mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg">
                                <SparklesIcon className="h-6 w-6 text-white" />
                            </div>
                            Marketing Automatisé
                        </h1>
                        <p className="text-gray-600 mt-2 max-w-2xl">
                            Lancez des campagnes marketing ciblées et suivez vos performances
                        </p>
                    </div>

                    <button
                        onClick={refreshClients}
                        disabled={generating}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        <ArrowPathIcon className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
                        Rafraîchir
                    </button>
                </div>

                {/* Cartes statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Clients totaux</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{clients.length}</p>
                            </div>
                            <UserGroupIcon className="h-10 w-10 text-indigo-100 bg-indigo-500 p-2 rounded-lg" />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Campagnes actives</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{campaignStats.activeCampaigns}</p>
                            </div>
                            <ChartBarIcon className="h-10 w-10 text-green-100 bg-green-500 p-2 rounded-lg" />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Taux de succès</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{campaignStats.successRate}%</p>
                            </div>
                            <EnvelopeIcon className="h-10 w-10 text-blue-100 bg-blue-500 p-2 rounded-lg" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Colonne principale - Sélection et lancement */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Panneau de sélection client */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                                <UserGroupIcon className="h-5 w-5 text-indigo-600" />
                                Sélection du Client
                            </h2>
                            <button
                                onClick={testMarketingAPI}
                                className="text-sm px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Tester API
                            </button>
                        </div>

                        {clients.length === 0 ? (
                            <div className="text-center py-10">
                                <UserGroupIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-700 mb-2">Aucun client disponible</h3>
                                <p className="text-gray-500 mb-4">Commencez par ajouter des clients dans la gestion clients</p>
                                <button
                                    onClick={() => window.location.href = '/admin/clients'}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    Gérer les clients
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Choisir un client pour la campagne
                                    </label>
                                    <select
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                        value={selectedClient}
                                        onChange={(e) => setSelectedClient(e.target.value)}
                                    >
                                        <option value="">-- Sélectionnez un client --</option>
                                        {clients.map(client => (
                                            <option key={client._id} value={client._id}>
                                                {client.firstName} {client.lastName} • {client.email} • {client.status}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {selectedClient && (() => {
                                    const client = clients.find(c => c._id === selectedClient);
                                    return (
                                        <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5">
                                            <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                                                <UserGroupIcon className="h-5 w-5" />
                                                Détails du client sélectionné
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-sm text-blue-700">Nom complet</p>
                                                    <p className="font-semibold text-blue-900">{client.firstName} {client.lastName}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-blue-700">Email</p>
                                                    <p className="font-semibold text-blue-900">{client.email}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-blue-700">Téléphone</p>
                                                    <p className="font-semibold text-blue-900">{client.phone || 'Non renseigné'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-blue-700">Localisation</p>
                                                    <p className="font-semibold text-blue-900">{client.city || 'Non renseignée'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-blue-700">Statut</p>
                                                    <span className={`px-3 py-1 text-xs rounded-full font-semibold ${
                                                        client.status === 'active' ? 'bg-green-100 text-green-800' :
                                                            client.status === 'prospect' ? 'bg-yellow-100 text-yellow-800' :
                                                                client.status === 'lead' ? 'bg-blue-100 text-blue-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {client.status}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-blue-700">Depuis</p>
                                                    <p className="font-semibold text-blue-900">
                                                        {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : 'Date inconnue'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}

                                <button
                                    onClick={handleLaunchCampaign}
                                    disabled={generating || !selectedClient}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-3"
                                >
                                    {generating ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            Lancement en cours...
                                        </>
                                    ) : (
                                        <>
                                            <PaperAirplaneIcon className="h-5 w-5" />
                                            Lancer la campagne marketing
                                        </>
                                    )}
                                </button>
                            </>
                        )}
                    </div>

                    {/* Liste des clients récents */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <UserGroupIcon className="h-5 w-5 text-indigo-600" />
                            Clients récents ({clients.length})
                        </h3>

                        {clients.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">Aucun client à afficher</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Client</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Contact</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Statut</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {clients.slice(0, 8).map(client => (
                                        <tr
                                            key={client._id}
                                            className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                                                selectedClient === client._id ? 'bg-blue-50' : ''
                                            }`}
                                        >
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
                                                        {client.firstName[0]}{client.lastName[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{client.firstName} {client.lastName}</p>
                                                        <p className="text-xs text-gray-500">{client.city || 'Non localisé'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div>
                                                    <p className="text-sm text-gray-600">{client.email}</p>
                                                    <p className="text-xs text-gray-500">{client.phone || 'Pas de téléphone'}</p>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                    <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                                                        client.status === 'active' ? 'bg-green-100 text-green-800' :
                                                            client.status === 'prospect' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {client.status}
                                                    </span>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>

                                {clients.length > 8 && (
                                    <div className="mt-4 text-center">
                                        <p className="text-sm text-gray-500">
                                            Affichage de 8 clients sur {clients.length}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Colonne latérale - Informations */}
                <div className="space-y-6">
                    {/* Panneau d'information */}
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6">
                        <h3 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                            <SparklesIcon className="h-5 w-5 text-indigo-600" />
                            Comment ça marche
                        </h3>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <div className="h-6 w-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                                <span className="text-sm text-indigo-800">Sélectionnez un client cible</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="h-6 w-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                                <span className="text-sm text-indigo-800">Lancez la campagne marketing</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="h-6 w-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                                <span className="text-sm text-indigo-800">Suivez les performances</span>
                            </li>
                        </ul>
                    </div>

                    {/* Statut des services */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Statut des services</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium">API Backend</span>
                                </div>
                                <span className="text-xs font-bold text-green-600">EN LIGNE</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium">Base de données</span>
                                </div>
                                <span className="text-xs font-bold text-green-600">CONNECTÉE</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                                    <span className="text-sm font-medium">Service Marketing</span>
                                </div>
                                <span className="text-xs font-bold text-yellow-600">PRÊT</span>
                            </div>
                        </div>
                    </div>

                    {/* Actions rapides */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
                        <div className="space-y-2">
                            <button
                                onClick={() => window.location.href = '/admin/clients'}
                                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-3"
                            >
                                <UserGroupIcon className="h-5 w-5 text-gray-600" />
                                <span>Gérer tous les clients</span>
                            </button>
                            <button
                                onClick={refreshClients}
                                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-3"
                            >
                                <ArrowPathIcon className="h-5 w-5 text-gray-600" />
                                <span>Actualiser la liste</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Marketing;