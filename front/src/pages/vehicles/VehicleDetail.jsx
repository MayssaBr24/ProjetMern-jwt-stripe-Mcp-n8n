import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { vehicleService, cartService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { toast } from 'react-hot-toast';
import {
    TruckIcon, CalendarIcon, CogIcon, UserIcon, CheckCircleIcon,
    ArrowLeftIcon, FireIcon, ShoppingCartIcon, PencilSquareIcon,
    TrashIcon, SparklesIcon, ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';

const VehicleDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [vehicle, setVehicle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(false);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => { fetchVehicle(); }, [id]);

    const fetchVehicle = async () => {
        try {
            setLoading(true);
            const response = await vehicleService.getById(id);
            setVehicle(response.data?.vehicle || response.data);
        } catch (error) {
            toast.error("Véhicule introuvable");
        } finally { setLoading(false); }
    };

    const handleDelete = async () => {
        if (window.confirm("Supprimer définitivement ce véhicule ?")) {
            try {
                await vehicleService.delete(id);
                toast.success("Véhicule supprimé du catalogue");
                navigate('/admin/vehicles'); // Redirige vers la gestion
            } catch (error) { toast.error("Erreur de suppression"); }
        }
    };

    const handleAddToCart = async () => {
        try {
            setAddingToCart(true);

            const cartItem = {
                vehicleId: vehicle._id,
                quantity: 1,
                options: {
                    warranty: 'none',
                    delivery: 'pickup',
                    accessories: []
                }
            };

            await cartService.addToCart(cartItem);

            // --- MESSAGE TOAST AMÉLIORÉ ---
            toast.success(
                (t) => (
                    <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden border border-slate-200">
                            <img
                                src={vehicle.images?.[0]?.url || '/placeholder.jpg'}
                                className="w-full h-full object-cover"
                                alt=""
                            />
                        </div>
                        <div>
                            <p className="font-black text-slate-900 text-sm">Excellent choix !</p>
                            <p className="text-xs text-slate-500">{vehicle.make} {vehicle.model} est dans votre panier.</p>
                        </div>
                    </div>
                ),
                { duration: 4000, position: 'bottom-right' }
            );

            // --- DÉCLENCHE LA MISE À JOUR DU BADGE ---
            window.dispatchEvent(new CustomEvent('cart-updated'));

        } catch (error) {
            toast.error("Impossible d'ajouter ce véhicule au panier");
        } finally {
            setAddingToCart(false);
        }
    };


    if (loading) return <div className="h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 bg-gray-50/50 min-h-screen">
            {/* Header de navigation */}
            <div className="flex justify-between items-center mb-8">
                <button onClick={() => navigate(-1)} className="group flex items-center text-gray-500 hover:text-blue-600 font-semibold transition-all">
                    <div className="p-2 rounded-full group-hover:bg-blue-50 mr-2 transition-all">
                        <ArrowLeftIcon className="h-5 w-5" />
                    </div>
                    Retour au catalogue
                </button>

                <div className="flex gap-3">
                    {/* BADGE DE STATUS */}
                    <span className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-sm ${
                        vehicle.status === 'available' ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'
                    }`}>
                        {vehicle.status === 'available' ? '• En Stock' : '• Réservé'}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* SECTION GAUCHE : VISUELS (7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white rounded-[2rem] shadow-2xl shadow-gray-200/50 overflow-hidden border border-white relative group">
                        <div className="h-[550px] bg-white">
                            <img
                                src={vehicle.images[activeImage]?.url || vehicle.images[activeImage]}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                alt="Main view"
                            />
                        </div>
                        {/* Overlay Gradient pour le luxe */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                    </div>

                    {/* Miniatures avec Glassmorphism */}
                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                        {vehicle.images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveImage(i)}
                                className={`relative flex-shrink-0 w-32 h-24 rounded-2xl overflow-hidden border-4 transition-all ${
                                    activeImage === i ? 'border-blue-600 scale-105 shadow-lg' : 'border-white opacity-60'
                                }`}
                            >
                                <img src={img.url || img} className="w-full h-full object-cover" alt="Thumb" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* SECTION DROITE : INFOS & ACTIONS (5 cols) */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/40 border border-gray-100">
                        <div className="space-y-2">
                            <h3 className="text-blue-600 font-bold tracking-[0.2em] uppercase text-sm">Automobiles Premium</h3>
                            <h1 className="text-5xl font-black text-gray-900 leading-tight">
                                {vehicle.make} <span className="font-light text-gray-400">{vehicle.model}</span>
                            </h1>
                        </div>

                        <div className="flex items-center gap-6 my-8 py-6 border-y border-gray-50">
                            <div>
                                <p className="text-3xl font-black text-gray-900">{vehicle.price.toLocaleString()} €</p>
                                <p className="text-gray-400 text-sm font-medium">Prix clé en main</p>
                            </div>
                            <div className="h-10 w-[2px] bg-gray-100" />
                            <div className="flex flex-col">
                                <span className="text-gray-900 font-bold">{vehicle.year}</span>
                                <span className="text-gray-400 text-sm">Millésime</span>
                            </div>
                        </div>

                        {/* BOUTONS D'ACTION DYNAMIQUE */}
                        <div className="grid grid-cols-1 gap-4 mt-10">
                            {user?.role === 'admin' ? (
                                <div className="space-y-3">
                                    <p className="text-xs font-bold text-gray-400 uppercase ml-1">Administration</p>
                                    <div className="flex gap-3">
                                        <Link
                                            to={`/admin/vehicles/edit/${vehicle._id}`}
                                            className="flex-1 flex items-center justify-center py-5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-lg hover:-translate-y-1"
                                        >
                                            <PencilSquareIcon className="h-5 w-5 mr-2 text-blue-400" />
                                            Modifier
                                        </Link>
                                        <button
                                            onClick={handleDelete}
                                            className="px-6 py-5 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-600 hover:text-white transition-all border border-red-100"
                                        >
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={handleAddToCart}
                                    disabled={vehicle.status !== 'available' || addingToCart}
                                    className="w-full py-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl font-black text-lg shadow-xl shadow-blue-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:grayscale"
                                >
                                    {addingToCart ? <LoadingSpinner size="sm" color="white" /> : <ShoppingCartIcon className="h-6 w-6" />}
                                    Réserver ce véhicule
                                </button>
                            )}
                        </div>
                    </div>

                    {/* CARACTÉRISTIQUES DÉTAILLÉES (Grille Moderne) */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600"><FireIcon className="h-6 w-6" /></div>
                            <div><p className="text-xs text-gray-400 font-bold uppercase">Énergie</p><p className="font-bold">{vehicle.fuelType}</p></div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className="p-3 bg-purple-50 rounded-2xl text-purple-600"><CogIcon className="h-6 w-6" /></div>
                            <div><p className="text-xs text-gray-400 font-bold uppercase">Boite</p><p className="font-bold">{vehicle.transmission || 'Auto'}</p></div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className="p-3 bg-orange-50 rounded-2xl text-orange-600"><SparklesIcon className="h-6 w-6" /></div>
                            <div><p className="text-xs text-gray-400 font-bold uppercase">Km</p><p className="font-bold">{vehicle.mileage?.toLocaleString()}</p></div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className="p-3 bg-green-50 rounded-2xl text-green-600"><ShieldCheckIcon className="h-6 w-6" /></div>
                            <div><p className="text-xs text-gray-400 font-bold uppercase">Garantie</p><p className="font-bold">12 Mois</p></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VehicleDetail;