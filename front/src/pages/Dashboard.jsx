import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
    TruckIcon,
    ShoppingCartIcon,
    ArrowRightIcon,
    SparklesIcon,
    CheckBadgeIcon,
    ClockIcon,
    WalletIcon,
    FireIcon
} from '@heroicons/react/24/solid';
import { vehicleService } from '../services/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Dashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [vehicles, setVehicles] = useState([]);
    const [stats, setStats] = useState({ available: 0, total: 0, reserved: 0 });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await vehicleService.getAll();
            let data = response.data?.vehicles || response.data || [];

            if (Array.isArray(data)) {
                setVehicles(data);
                setStats({
                    total: data.length,
                    available: data.filter(v => v?.status === 'available').length,
                    reserved: data.filter(v => v?.status === 'reserved').length
                });
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (p) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(p || 0);

    if (loading) return <div className="flex items-center justify-center min-h-[600px]"><LoadingSpinner size="lg" color="blue" /></div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-10 animate-fadeIn">

            {/* --- SECTION BIENVENUE : HERO GRADIENT --- */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 md:p-12 shadow-2xl shadow-blue-900/20">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest border border-blue-500/30">
                            <SparklesIcon className="h-4 w-4" />
                            Membre {user?.role === 'admin' ? 'Administrateur' : 'Premium'}
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                            Ravi de vous voir, <br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                                {user?.firstName} {user?.lastName}
                            </span>
                        </h1>
                        <p className="text-slate-400 font-medium max-w-md">
                            Votre garage personnel est prêt. Gérez vos coups de cœur et vos transactions en un clin d'œil.
                        </p>
                    </div>
                    <div className="flex flex-col items-center bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-inner">
                        <CheckBadgeIcon className="h-12 w-12 text-blue-400 mb-2" />
                        <span className="text-white font-bold text-lg">Statut : Vérifié</span>
                        <p className="text-blue-300 text-xs font-medium">Accès complet débloqué</p>
                    </div>
                </div>
            </div>

            {/* --- CARTES DE STATISTIQUES GLASS --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Stats 1 */}
                <div className="group bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-50 hover:-translate-y-2 transition-all duration-300">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <TruckIcon className="h-7 w-7" />
                        </div>
                        <span className="text-xs font-black text-slate-300 uppercase tracking-widest">En Stock</span>
                    </div>
                    <p className="text-4xl font-black text-slate-900 mb-1">{stats.available}</p>
                    <p className="text-slate-400 font-bold text-sm">Véhicules prêts à rouler</p>
                    <Link to="/vehicles" className="mt-6 flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest hover:gap-4 transition-all">
                        Explorer <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                </div>

                {/* Stats 2 */}
                <div className="group bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-50 hover:-translate-y-2 transition-all duration-300">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl group-hover:bg-amber-500 group-hover:text-white transition-colors">
                            <ClockIcon className="h-7 w-7" />
                        </div>
                        <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Attente</span>
                    </div>
                    <p className="text-4xl font-black text-slate-900 mb-1">{stats.reserved}</p>
                    <p className="text-slate-400 font-bold text-sm">Réservations en cours</p>
                    <div className="mt-6 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${(stats.reserved / stats.total) * 100}%` }}></div>
                    </div>
                </div>

                {/* Stats 3 */}
                <div className="group bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-50 hover:-translate-y-2 transition-all duration-300">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <WalletIcon className="h-7 w-7" />
                        </div>
                        <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Budget</span>
                    </div>
                    <p className="text-4xl font-black text-slate-900 mb-1">0 €</p>
                    <p className="text-slate-400 font-bold text-sm">Total des investissements</p>
                    <Link to="/orders" className="mt-6 flex items-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-widest hover:gap-4 transition-all">
                        Historique <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                </div>
            </div>

            {/* --- DERNIÈRES PÉPITES (Récents) --- */}
            <div className="space-y-6">
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Nouveautés du Parc</h2>
                        <p className="text-slate-500 font-medium">Les arrivages de la semaine à ne pas manquer</p>
                    </div>
                    <Link to="/vehicles" className="px-6 py-3 bg-slate-100 text-slate-900 rounded-2xl font-black text-sm hover:bg-slate-900 hover:text-white transition-all">
                        Voir tout le catalogue
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {vehicles.slice(0, 3).map((v) => (
                        <Link key={v._id} to={`/vehicles/${v._id}`} className="group relative bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500">
                            <div className="h-56 relative overflow-hidden">
                                <img src={v.images?.[0]?.url || v.images?.[0]} alt={v.make} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-4 py-1 rounded-full text-[10px] font-black uppercase text-slate-900">
                                    {v.year}
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">{v.make} <span className="font-light text-slate-400">{v.model}</span></h3>
                                <div className="mt-4 flex justify-between items-center">
                                    <span className="text-2xl font-black text-slate-900">{formatPrice(v.price)}</span>
                                    <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                                        <ArrowRightIcon className="h-5 w-5" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* --- ACTIONS RAPIDES FLOTTANTES --- */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Tendances', icon: FireIcon, color: 'text-orange-500', bg: 'bg-orange-50', link: '/vehicles' },
                    { label: 'Support', icon: SparklesIcon, color: 'text-blue-500', bg: 'bg-blue-50', link: '/contact' },
                    { label: 'Paramètres', icon: ClockIcon, color: 'text-slate-500', bg: 'bg-slate-50', link: '/profile' },
                ].map((action, i) => (
                    <Link key={i} to={action.link} className="flex flex-col items-center justify-center p-6 bg-white rounded-3xl border border-slate-100 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 transition-all">
                        <div className={`p-4 ${action.bg} ${action.color} rounded-2xl mb-3`}>
                            <action.icon className="h-6 w-6" />
                        </div>
                        <span className="font-black text-slate-900 tracking-tighter">{action.label}</span>
                    </Link>
                ))}
            </div>

        </div>
    );
};

export default Dashboard;