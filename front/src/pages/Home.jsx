import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { vehicleService } from '../services/api'; // On garde ton service
import LoadingSpinner from '../components/ui/LoadingSpinner'; // On garde ton spinner
import { useAuth } from '../context/AuthContext';
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    ArrowRightIcon,
    SparklesIcon,
    MapPinIcon,
    PhoneIcon,
    UserCircleIcon,
    ArrowLongRightIcon
} from '@heroicons/react/24/outline';

const Home = () => {
    const { user } = useAuth(); // Pour savoir si on affiche "Login" ou "Mon Espace"
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ fuelType: '' });

    // --- LOGIQUE DE RÉCUPÉRATION (Basée sur ton code) ---
    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                setLoading(true);
                const response = await vehicleService.getAll();
                let data = response.data?.vehicles || response.data || [];
                setVehicles(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error('Error fetching vehicles:', error);
                setVehicles([]);
            } finally {
                setLoading(false);
            }
        };
        fetchVehicles();
    }, []);

    // --- FILTRES ---
    const filteredVehicles = vehicles.filter(v => {
        if (!v) return false;
        const matchesSearch = !searchTerm || v.make?.toLowerCase().includes(searchTerm.toLowerCase()) || v.model?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilters = (!filters.fuelType || v.fuelType === filters.fuelType);
        return matchesSearch && matchesFilters;
    });

    const formatPrice = (price) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(price || 0);

    // --- RENDU ---
    if (loading) return <div className="h-screen flex items-center justify-center bg-slate-900"><LoadingSpinner size="lg" color="white" /></div>;

    return (
        <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-500 selection:text-white">

            {/* ================= HEADER / NAVBAR TRANSPARENT ================= */}
            <nav className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-6 md:px-12 max-w-7xl mx-auto">
                <div className="text-2xl font-black text-white tracking-tighter">
                    AUTO<span className="text-blue-400">LOC</span>.
                </div>

                {/* BOUTON LOGIN / MON COMPTE */}
                <div>
                    {user ? (
                        <Link to="/vehicles" className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-full font-bold hover:bg-white hover:text-slate-900 transition-all">
                            <UserCircleIcon className="h-6 w-6" />
                            <span>Mon Espace</span>
                        </Link>
                    ) : (
                        <Link to="/login" className="group flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-blue-600/30 transition-all hover:scale-105">
                            <span>Se Connecter</span>
                            <ArrowRightIcon className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    )}
                </div>
            </nav>

            {/* ================= HERO SECTION (GRANDE BANNIÈRE) ================= */}
            <header className="relative bg-slate-900 pt-40 pb-48 overflow-hidden rounded-b-[3rem] md:rounded-b-[5rem] shadow-2xl">
                {/* Animations d'arrière-plan (Blobs) */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl">
                    <div className="absolute top-20 right-10 w-96 h-96 bg-indigo-600/30 rounded-full blur-[100px] animate-pulse" />
                    <div className="absolute bottom-20 left-10 w-80 h-80 bg-blue-500/20 rounded-full blur-[80px]" />
                </div>

                <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/30 text-indigo-300 text-sm font-bold uppercase tracking-wider mb-8 backdrop-blur-sm">
                        <SparklesIcon className="h-4 w-4" />
                        Nouvelle Arrivage 2024
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
                        Conduisez l'excellence <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">sans compromis.</span>
                    </h1>
                    <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        Explorez notre flotte premium. Des citadines agiles aux SUV robustes, trouvez le véhicule qui correspond à votre style de vie.
                    </p>
                </div>
            </header>

            {/* ================= BARRE DE RECHERCHE FLOTTANTE ================= */}
            <div className="relative z-30 max-w-4xl mx-auto px-6 -mt-24">
                <div className="bg-white/90 backdrop-blur-xl p-4 rounded-3xl shadow-2xl shadow-slate-900/10 border border-white flex flex-col md:flex-row gap-4 items-center ring-1 ring-slate-900/5">
                    <div className="flex-1 relative w-full">
                        <MagnifyingGlassIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Rechercher (ex: Audi, BMW...)"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-14 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-slate-800 font-semibold placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div>
                    <div className="w-full md:w-auto flex gap-3">
                        <select
                            onChange={(e) => setFilters({...filters, fuelType: e.target.value})}
                            className="w-full md:w-48 px-6 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 cursor-pointer hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tous carburants</option>
                            <option value="Essence">Essence</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Électrique">Électrique</option>
                        </select>
                        <button className="px-6 py-4 bg-slate-900 text-white rounded-2xl hover:bg-blue-600 transition-colors shadow-xl flex items-center justify-center">
                            <FunnelIcon className="h-6 w-6" />
                        </button>
                    </div>
                </div>
            </div>

            {/* ================= LISTE DES VÉHICULES ================= */}
            <section className="py-24 max-w-7xl mx-auto px-6">
                <div className="flex items-end justify-between mb-12">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900">Véhicules en vedette</h2>
                        <p className="text-slate-500 mt-2 font-medium">Les meilleures offres sélectionnées pour vous</p>
                    </div>
                    <Link to="/vehicles" className="hidden md:flex items-center gap-2 text-blue-600 font-bold hover:underline">
                        Tout voir <ArrowLongRightIcon className="h-5 w-5" />
                    </Link>
                </div>

                {filteredVehicles.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                        <p className="text-xl text-slate-400 font-bold">Aucun véhicule trouvé...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredVehicles.slice(0, 6).map((vehicle) => ( // On affiche max 6 voitures sur la home
                            <div key={vehicle._id} className="group bg-white rounded-[2rem] border border-slate-100 p-3 shadow-sm hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2">
                                <div className="relative h-60 overflow-hidden rounded-[1.5rem]">
                                    <img
                                        src={vehicle.images?.[0]?.url || vehicle.images?.[0] || 'https://via.placeholder.com/400'}
                                        alt={vehicle.make}
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-slate-900 shadow-lg">
                                        {vehicle.fuelType}
                                    </div>
                                </div>
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-black text-slate-900">{vehicle.make} <span className="text-slate-400 font-normal">{vehicle.model}</span></h3>
                                    </div>
                                    <p className="text-slate-500 text-sm font-medium mb-6 flex items-center gap-2">
                                        {vehicle.year} • {vehicle.mileage?.toLocaleString()} km
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-2xl font-black text-slate-900">{formatPrice(vehicle.price)}</p>
                                        <Link to={`/vehicles/${vehicle._id}`} className="h-12 w-12 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all group-hover:rotate-45">
                                            <ArrowRightIcon className="h-5 w-5 stroke-2" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filteredVehicles.length > 6 && (
                    <div className="mt-12 text-center">
                        <Link to="/vehicles" className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-900 px-8 py-4 rounded-full font-bold hover:bg-slate-50 transition-all shadow-sm">
                            Voir tout le catalogue
                            <ArrowRightIcon className="h-5 w-5" />
                        </Link>
                    </div>
                )}
            </section>

            {/* ================= SECTION CONTACT / FOOTER MODERNE ================= */}
            <footer className="bg-slate-900 text-white pt-20 pb-10 rounded-t-[3rem] mt-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-20">
                        <div>
                            <h2 className="text-4xl md:text-5xl font-black mb-6">Prêt à prendre la route ?</h2>
                            <p className="text-slate-400 text-lg mb-8">
                                Notre équipe est disponible pour répondre à toutes vos questions. N'hésitez pas à nous contacter pour un essai ou un devis.
                            </p>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400">
                                        <PhoneIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500 font-bold uppercase">Appelez-nous</p>
                                        <p className="text-xl font-bold">+216 71 123 456</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400">
                                        <MapPinIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500 font-bold uppercase">Notre Agence</p>
                                        <p className="text-xl font-bold">Les Berges du Lac, Tunis</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Formulaire Contact Rapide */}
                        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-3xl">
                            <h3 className="text-2xl font-bold mb-6">Laissez-nous un message</h3>
                            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                                <input type="text" placeholder="Votre Nom" className="w-full bg-slate-800/50 border-none text-white placeholder:text-slate-500 rounded-xl px-4 py-4 focus:ring-2 focus:ring-blue-500" />
                                <input type="email" placeholder="Votre Email" className="w-full bg-slate-800/50 border-none text-white placeholder:text-slate-500 rounded-xl px-4 py-4 focus:ring-2 focus:ring-blue-500" />
                                <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/50">
                                    Envoyer le message
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-8 text-center text-slate-500 font-medium">
                        <p>© 2024 AutoLoc. Tous droits réservés.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;