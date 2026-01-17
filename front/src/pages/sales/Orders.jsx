// src/pages/sales/Orders.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
    ShoppingBagIcon,
    CheckCircleIcon,
    ClockIcon,
    TruckIcon,
    CurrencyEuroIcon,
    DocumentTextIcon,
    ArrowPathIcon,
    XCircleIcon
} from '@heroicons/react/24/outline';

const Orders = () => {
    const { id } = useParams();
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchOrder(id);
        } else {
            fetchOrders();
        }
    }, [id]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            // Note: Tu devras créer une route spécifique pour les commandes client
            // Pour l'instant, on utilise getAll()
            const response = await orderService.getAll();
            setOrders(response.data || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrder = async (orderId) => {
        try {
            setLoading(true);
            const response = await orderService.getById(orderId);
            setSelectedOrder(response.data);
        } catch (error) {
            console.error('Error fetching order:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusConfig = (status) => {
        const configs = {
            'pending': {
                color: 'bg-yellow-100 text-yellow-800',
                icon: ClockIcon,
                text: 'En attente'
            },
            'payment_pending': {
                color: 'bg-orange-100 text-orange-800',
                icon: ClockIcon,
                text: 'Paiement en attente'
            },
            'paid': {
                color: 'bg-blue-100 text-blue-800',
                icon: CheckCircleIcon,
                text: 'Payé'
            },
            'processing': {
                color: 'bg-purple-100 text-purple-800',
                icon: ArrowPathIcon,
                text: 'En traitement'
            },
            'shipped': {
                color: 'bg-indigo-100 text-indigo-800',
                icon: TruckIcon,
                text: 'Expédié'
            },
            'delivered': {
                color: 'bg-green-100 text-green-800',
                icon: CheckCircleIcon,
                text: 'Livré'
            },
            'cancelled': {
                color: 'bg-red-100 text-red-800',
                icon: XCircleIcon,
                text: 'Annulé'
            },
            'refunded': {
                color: 'bg-gray-100 text-gray-800',
                icon: CurrencyEuroIcon,
                text: 'Remboursé'
            }
        };
        return configs[status] || { color: 'bg-gray-100 text-gray-800', icon: ClockIcon, text: status };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <LoadingSpinner size="lg" color="blue" />
            </div>
        );
    }

    // Page de détail de commande
    if (selectedOrder && id) {
        const StatusIcon = getStatusConfig(selectedOrder.status).icon;

        return (
            <div className="space-y-6">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
                    <div className="flex justify-between items-center">
                        <div>
                            <Link to="/orders" className="flex items-center text-blue-100 hover:text-white mb-2">
                                ← Retour à mes commandes
                            </Link>
                            <h1 className="text-2xl font-bold">Commande {selectedOrder.orderNumber}</h1>
                            <p className="text-blue-100 mt-1">
                                Passée le {formatDate(selectedOrder.orderDate)}
                            </p>
                        </div>
                        <div className={`px-4 py-2 rounded-full flex items-center ${getStatusConfig(selectedOrder.status).color}`}>
                            <StatusIcon className="h-5 w-5 mr-2" />
                            <span className="font-medium">{getStatusConfig(selectedOrder.status).text}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Détails de la commande */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Articles */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Articles commandés</h3>
                            <div className="space-y-4">
                                {selectedOrder.items?.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center">
                                            <div className="h-16 w-20 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-md overflow-hidden mr-4">
                                                {item.vehicle?.images?.[0]?.url ? (
                                                    <img src={item.vehicle.images[0].url} alt={item.vehicle.make} className="h-full w-full object-cover" />
                                                ) : (
                                                    <div className="h-full flex items-center justify-center">
                                                        <TruckIcon className="h-8 w-8 text-white" />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium">{item.vehicle?.make} {item.vehicle?.model}</p>
                                                <p className="text-sm text-gray-500">Quantité: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <p className="font-medium">{formatPrice(item.totalPrice || item.unitPrice * item.quantity)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Informations de paiement */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations de paiement</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm text-gray-500 mb-2">Méthode de paiement</p>
                                    <p className="font-medium">{selectedOrder.payment?.method === 'credit_card' ? 'Carte bancaire' : 'Virement'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-2">Statut du paiement</p>
                                    <p className="font-medium">{selectedOrder.payment?.status === 'completed' ? 'Complété' : 'En attente'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-2">Date du paiement</p>
                                    <p className="font-medium">
                                        {selectedOrder.payment?.paymentDate ? formatDate(selectedOrder.payment.paymentDate) : 'En attente'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-2">ID Transaction</p>
                                    <p className="font-medium text-sm">{selectedOrder.payment?.transactionId || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Récapitulatif */}
                    <div className="space-y-6">
                        {/* Résumé */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Récapitulatif</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Sous-total</span>
                                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                                </div>
                                {selectedOrder.shippingCost > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Livraison</span>
                                        <span>{formatPrice(selectedOrder.shippingCost)}</span>
                                    </div>
                                )}
                                {selectedOrder.discount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Réduction</span>
                                        <span>-{formatPrice(selectedOrder.discount)}</span>
                                    </div>
                                )}
                                <div className="pt-3 border-t border-gray-200">
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total</span>
                                        <span className="text-blue-600">{formatPrice(selectedOrder.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                            <div className="space-y-3">
                                <button className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center">
                                    <DocumentTextIcon className="h-5 w-5 mr-2" />
                                    Télécharger la facture
                                </button>
                                {selectedOrder.status === 'delivered' && (
                                    <button className="w-full py-3 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors font-medium">
                                        Laisser un avis
                                    </button>
                                )}
                                {selectedOrder.status === 'pending' && (
                                    <button className="w-full py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium">
                                        Annuler la commande
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Suivi */}
                        {selectedOrder.delivery?.trackingNumber && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Suivi de livraison</h3>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm text-gray-500">Transporteur</p>
                                        <p className="font-medium">{selectedOrder.delivery.carrier}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Numéro de suivi</p>
                                        <p className="font-medium">{selectedOrder.delivery.trackingNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Livraison estimée</p>
                                        <p className="font-medium">
                                            {selectedOrder.delivery.estimatedDelivery ?
                                                formatDate(selectedOrder.delivery.estimatedDelivery) : 'Non disponible'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Page liste des commandes
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
                <h1 className="text-2xl font-bold">Mes commandes</h1>
                <p className="text-blue-100 mt-1">
                    Suivez l'état de vos commandes et accédez à vos factures
                </p>
            </div>

            {/* Liste des commandes */}
            {orders.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
                    <ShoppingBagIcon className="h-20 w-20 text-gray-300 mx-auto mb-6" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune commande</h3>
                    <p className="text-gray-600 mb-8">Vous n'avez pas encore passé de commande</p>
                    <Link
                        to="/vehicles"
                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium"
                    >
                        <TruckIcon className="h-5 w-5 mr-2" />
                        Parcourir les véhicules
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const StatusIcon = getStatusConfig(order.status).icon;

                        return (
                            <Link
                                key={order._id}
                                to={`/orders/${order._id}`}
                                className="block bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow hover:border-blue-300"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                Commande #{order.orderNumber}
                                            </h3>
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getStatusConfig(order.status).color}`}>
                        <StatusIcon className="h-4 w-4 mr-1.5" />
                                                {getStatusConfig(order.status).text}
                      </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                                            <div>
                                                <p className="text-gray-500">Date</p>
                                                <p>{formatDate(order.orderDate)}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Articles</p>
                                                <p>{order.items?.length || 0} véhicule(s)</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Montant</p>
                                                <p className="font-medium text-gray-900">{formatPrice(order.total)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">
                    <span className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium">
                      Voir les détails
                      <svg className="h-4 w-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

            {/* Statistiques */}
            {orders.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Vos statistiques</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <p className="text-2xl font-bold text-blue-600">{orders.length}</p>
                            <p className="text-gray-600">Commandes totales</p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <p className="text-2xl font-bold text-green-600">
                                {orders.filter(o => o.status === 'delivered').length}
                            </p>
                            <p className="text-gray-600">Livrées</p>
                        </div>
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                            <p className="text-2xl font-bold text-yellow-600">
                                {orders.filter(o => o.status === 'pending' || o.status === 'processing').length}
                            </p>
                            <p className="text-gray-600">En cours</p>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <p className="text-2xl font-bold text-purple-600">
                                {formatPrice(orders.reduce((sum, order) => sum + order.total, 0))}
                            </p>
                            <p className="text-gray-600">Dépensé total</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Orders;