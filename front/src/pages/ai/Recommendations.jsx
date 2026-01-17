// src/pages/ai/Recommendations.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    SparklesIcon,
    TruckIcon,
    HeartIcon,
    LightBulbIcon
} from '@heroicons/react/24/outline';
import { vehicleService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const Recommendations = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [aiInsights, setAiInsights] = useState('');

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        try {
            setLoading(true);

            // Appel à l'API IA pour les recommandations
            const response = await fetch('/llm', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setRecommendations(data.recommendations || []);
                setAiInsights(data.insights || '');
            }

        } catch (error) {
            console.error('Error fetching recommendations:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
        }).format(price || 0);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <LoadingSpinner size="lg" color="purple" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header IA */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Recommandations IA</h1>
                        <p className="text-purple-100 mt-1">
                            Véhicules sélectionnés spécialement pour vous
                        </p>
                    </div>
                    <SparklesIcon className="h-12 w-12 text-yellow-300" />
                </div>
            </div>

            {/* Insights IA */}
            {aiInsights && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                    <div className="flex items-center mb-4">
                        <LightBulbIcon className="h-6 w-6 text-blue-600 mr-3" />
                        <h3 className="text-lg font-semibold text-gray-900">Analyse IA de votre profil</h3>
                    </div>
                    <p className="text-gray-700 whitespace-pre-line">{aiInsights}</p>
                </div>
            )}

            {/* Recommandations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.length > 0 ? (
                    recommendations.map((vehicle, index) => (
                        <Link
                            key={vehicle._id}
                            to={`/vehicles/${vehicle._id}`}
                            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group"
                        >
                            <div className="relative">
                                <div className="h-48 bg-gradient-to-r from-purple-400 to-pink-400 relative">
                                    {vehicle.images?.[0]?.url ? (
                                        <img
                                            src={vehicle.images[0].url}
                                            alt={vehicle.make}
                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="h-full flex items-center justify-center">
                                            <TruckIcon className="h-16 w-16 text-white" />
                                        </div>
                                    )}

                                    {/* Badge IA */}
                                    <div className="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
                                        <SparklesIcon className="h-3 w-3 mr-1" />
                                        Recommandé IA
                                    </div>

                                    {/* Score de match */}
                                    {vehicle.matchScore && (
                                        <div className="absolute top-4 right-4 bg-white text-purple-600 px-3 py-1 rounded-full text-sm font-bold">
                                            {vehicle.matchScore}% match
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="mb-4">
                                    <h3 className="text-xl font-bold text-gray-900">
                                        {vehicle.make} {vehicle.model}
                                    </h3>
                                    <p className="text-gray-600 mt-1">
                                        {vehicle.year} • {vehicle.mileage?.toLocaleString()} km • {vehicle.fuelType}
                                    </p>
                                </div>

                                {/* Raison de la recommandation */}
                                {vehicle.recommendationReason && (
                                    <div className="mb-4 p-3 bg-purple-50 rounded-lg">
                                        <p className="text-sm text-purple-700">
                                            {vehicle.recommendationReason}
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-2xl font-bold text-purple-600">
                                            {formatPrice(vehicle.price)}
                                        </p>
                                        <p className="text-sm text-gray-500">Prix TTC</p>
                                    </div>
                                    <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium">
                                        Voir détails
                                    </button>
                                </div>
                            </div>
                        </Link>
                    ))
                ) : (
                    <div className="col-span-3 text-center py-12">
                        <SparklesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune recommandation</h3>
                        <p className="text-gray-600 mb-8">
                            Complétez votre profil pour recevoir des recommandations personnalisées
                        </p>
                        <Link
                            to="/profile"
                            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium"
                        >
                            Compléter mon profil
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Recommendations;