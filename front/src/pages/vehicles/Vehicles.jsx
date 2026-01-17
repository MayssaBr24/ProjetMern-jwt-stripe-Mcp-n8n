// src/pages/vehicles/Vehicles.jsx
import React, { useState, useEffect } from 'react';
import { vehicleService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
    TruckIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    SparklesIcon,
    ArrowRightIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Vehicles = () => {
    const { user } = useAuth(); // Récupération de l'utilisateur pour vérifier le rôle admin
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ make: '', minPrice: '', maxPrice: '', fuelType: '' });

    useEffect(() => { fetchVehicles(); }, []);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const response = await vehicleService.getAll();
            let data = response.data?.vehicles || response.data || [];
            setVehicles(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error:', error);
            setVehicles([]);
        } finally { setLoading(false); }
    };

    const formatPrice = (price) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(price || 0);

    const getStatusStyles = (status) => {
        const styles = {
            'available': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
            'reserved': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
            'sold': 'bg-rose-500/10 text-rose-600 border-rose-500/20'
        };
        return styles[status] || 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    };

    const filteredVehicles = vehicles.filter(v => {
        if (!v) return false;
        const matchesSearch = !searchTerm || v.make?.toLowerCase().includes(searchTerm.toLowerCase()) || v.model?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilters = (!filters.make || v.make === filters.make) && (!filters.fuelType || v.fuelType === filters.fuelType);
        return matchesSearch && matchesFilters;
    });

    if (loading) return <div className="flex items-center justify-center min-h-[600px]"><LoadingSpinner size="lg" color="blue" /></div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">

            {/* --- HEADER MODERNE --- */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 md:p-12 shadow-2xl">
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />

                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-[0.2em] text-xs">
                            <SparklesIcon className="h-4 w-4" />
                            Premium Selection
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-white">Notre Parc <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Automobile</span></h1>
                        <p className="text-slate-400 font-medium max-w-md">Découvrez une sélection exclusive de {vehicles.length} véhicules d'exception, révisés et garantis.</p>
                    </div>

                    {/* BOUTON AJOUTER (ADMIN SEULEMENT) */}
                    {user?.role === 'admin' && (
                        <Link
                            to="/admin/vehicles/add"
                            className="group flex items-center justify-center gap-3 bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-blue-500 hover:text-white transition-all duration-300 active:scale-95"
                        >
                            <PlusIcon className="h-6 w-6 stroke-[3px]" />
                            Ajouter un véhicule
                        </Link>
                    )}
                </div>
            </div>

            {/* --- BARRE DE RECHERCHE --- */}
            <div className="bg-white/70 backdrop-blur-xl sticky top-4 z-10 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-white p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Quelle voiture recherchez-vous ? (Marque, Modèle...)"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-slate-100/50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500/50 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            onChange={(e) => setFilters({...filters, fuelType: e.target.value})}
                            className="px-6 py-4 bg-slate-100/50 border-none rounded-2xl font-bold text-slate-700 focus:ring-2 focus:ring-blue-500/50"
                        >
                            <option value="">Carburant</option>
                            <option value="Essence">Essence</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Électrique">Électrique</option>
                        </select>
                        <button className="p-4 bg-slate-900 text-white rounded-2xl hover:bg-blue-600 transition-colors shadow-lg shadow-slate-900/20">
                            <FunnelIcon className="h-6 w-6" />
                        </button>
                    </div>
                </div>
            </div>

            {/* --- GRILLE DE VÉHICULES --- */}
            {filteredVehicles.length === 0 ? (
                <div className="py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
                    <TruckIcon className="h-20 w-20 text-slate-200 mx-auto mb-4" />
                    <p className="text-xl font-bold text-slate-400">Aucun véhicule ne correspond à vos critères</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredVehicles.map((vehicle) => (
                        <Link
                            key={vehicle._id}
                            to={`/vehicles/${vehicle._id}`}
                            className="group bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2 flex flex-col"
                        >
                            {/* IMAGE CONTAINER */}
                            <div className="relative h-64 overflow-hidden">
                                <img
                                    src={vehicle.images?.[0]?.url || vehicle.images?.[0]}
                                    alt={vehicle.make}
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                <div className={`absolute top-5 left-5 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border backdrop-blur-md ${getStatusStyles(vehicle.status)}`}>
                                    {vehicle.status}
                                </div>
                            </div>

                            {/* CONTENT */}
                            <div className="p-8 space-y-6 flex-1 flex flex-col">
                                <div className="space-y-2">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                                            {vehicle.make} <span className="font-light text-slate-400">{vehicle.model}</span>
                                        </h3>
                                    </div>
                                    <p className="text-slate-500 font-medium flex items-center gap-2">
                                        {vehicle.year} <span className="w-1 h-1 bg-slate-300 rounded-full" /> {vehicle.mileage?.toLocaleString()} km <span className="w-1 h-1 bg-slate-300 rounded-full" /> {vehicle.fuelType}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 py-4 border-y border-slate-50">
                                    <div className="text-center bg-slate-50 rounded-xl py-2">
                                        <p className="text-[10px] text-slate-400 font-black uppercase">Boite</p>
                                        <p className="text-sm font-bold text-slate-700">{vehicle.transmission || 'Manuelle'}</p>
                                    </div>
                                    <div className="text-center bg-slate-50 rounded-xl py-2">
                                        <p className="text-[10px] text-slate-400 font-black uppercase">Moteur</p>
                                        <p className="text-sm font-bold text-slate-700">{vehicle.engineSize || '1.6L'}</p>
                                    </div>
                                </div>

                                <div className="mt-auto pt-4 flex justify-between items-center">
                                    <div>
                                        <p className="text-sm text-slate-400 font-bold">Prix de vente</p>
                                        <p className="text-3xl font-black text-slate-900 leading-none">{formatPrice(vehicle.price)}</p>
                                    </div>
                                    <div className="h-14 w-14 rounded-2xl bg-slate-900 flex items-center justify-center text-white group-hover:bg-blue-600 transition-colors group-hover:rotate-12 duration-300">
                                        <ArrowRightIcon className="h-6 w-6 stroke-[3px]" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Vehicles;