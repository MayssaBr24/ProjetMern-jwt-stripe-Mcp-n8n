import React, { useState, useEffect } from 'react'; // Ajout de useState et useEffect
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cartService } from '../../services/api'; // Import du service pour récupérer les données réelles
import {
    ShoppingCartIcon,
    UserIcon,
    ArrowRightOnRectangleIcon,
    ChevronDownIcon,
    KeyIcon,
    UsersIcon,
    SparklesIcon,
    Squares2X2Icon
} from '@heroicons/react/24/solid';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user?.role === 'admin';

    // --- ÉTAT DU COMPTEUR ---
    const [cartCount, setCartCount] = useState(0);

    // --- FONCTION DE MISE À JOUR ---
    const updateCartBadge = async () => {
        try {
            const response = await cartService.getCart();
            if (response.data?.success && response.data.cart?.items) {
                // Calcule le nombre total d'articles (somme des quantités)
                const total = response.data.cart.items.reduce((acc, item) => acc + (item.quantity || 1), 0);
                setCartCount(total);
            }
        } catch (error) {
            console.error("Erreur badge panier:", error);
        }
    };

    useEffect(() => {
        // Initialisation au chargement
        if (user && !isAdmin) {
            updateCartBadge();
        }

        // Écoute l'événement 'cart-updated' déclenché par handleAddToCart
        const handleCartUpdate = () => updateCartBadge();
        window.addEventListener('cart-updated', handleCartUpdate);

        return () => window.removeEventListener('cart-updated', handleCartUpdate);
    }, [user, isAdmin]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-[100] border-b border-slate-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20">

                    {/* --- LOGO --- */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-3 group">
                            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20 group-hover:rotate-6 transition-transform duration-300">
                                <KeyIcon className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="text-xl font-black text-slate-900 tracking-tighter uppercase">
                                    AutoMarket<span className="text-blue-600 font-black">Pro</span>
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 tracking-[0.2em] uppercase">Location & Vente</span>
                            </div>
                        </Link>
                    </div>

                    {/* --- NAVIGATION CENTRALE --- */}
                    <div className="hidden lg:flex items-center gap-2">
                        <Link to="/dashboard" className="px-4 py-2 text-sm font-black text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all flex items-center gap-2">
                            <Squares2X2Icon className="h-4 w-4" /> Dashboard
                        </Link>
                        <Link to="/vehicles" className="px-4 py-2 text-sm font-black text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                            Véhicules
                        </Link>

                        {isAdmin && (
                            <div className="flex items-center gap-2 ml-4 pl-4 border-l border-slate-100">
                                <Link to="/admin/users" className="px-4 py-2 text-sm font-black text-slate-900 hover:bg-slate-100 rounded-xl transition-all flex items-center gap-2">
                                    <UsersIcon className="h-4 w-4 text-blue-600" /> Clients
                                </Link>
                                <Link to="/admin/marketing" className="px-4 py-2 text-sm font-black text-slate-900 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-all flex items-center gap-2">
                                    <SparklesIcon className="h-4 w-4" /> Marketing IA
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* --- ICONS DROITE --- */}
                    <div className="flex items-center gap-3">

                        {/* --- PANIER DYNAMIQUE --- */}
                        {!isAdmin && (
                            <Link to="/cart" className="relative p-2.5 text-slate-500 hover:bg-slate-50 rounded-full transition-all group">
                                <ShoppingCartIcon className="h-6 w-6 group-hover:text-blue-600" />
                                {cartCount > 0 && (
                                    <span className="absolute top-1 right-1 bg-blue-600 text-white text-[10px] font-black rounded-full h-4 w-4 flex items-center justify-center ring-2 ring-white animate-popIn">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        )}

                        {/* PROFIL UTILISATEUR */}
                        <div className="relative group ml-2">
                            <button className="flex items-center gap-3 p-1.5 pr-3 bg-slate-50 rounded-full hover:bg-slate-100 transition-all focus:outline-none ring-1 ring-slate-100">
                                <div className="h-9 w-9 bg-slate-900 rounded-full flex items-center justify-center text-white font-black text-sm shadow-md">
                                    {user?.firstName?.charAt(0) || 'U'}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1">
                                        {user?.role}
                                    </p>
                                    <p className="text-sm font-black text-slate-900 leading-none">
                                        {user?.firstName}
                                    </p>
                                </div>
                                <ChevronDownIcon className="h-4 w-4 text-slate-400 group-hover:rotate-180 transition-transform duration-300" />
                            </button>

                            {/* DROPDOWN MENU */}
                            <div className="absolute right-0 w-64 mt-3 py-3 bg-white rounded-[1.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[110] transform origin-top-right group-hover:translate-y-0 translate-y-4">
                                <div className="px-5 py-3 mb-2">
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Compte connecté</p>
                                    <p className="text-sm font-black text-slate-900 truncate">{user?.firstName} {user?.lastName}</p>
                                </div>

                                <div className="px-2 space-y-1">
                                    <Link to="/profile" className="flex items-center px-4 py-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors">
                                        <UserIcon className="h-5 w-5 mr-3 text-slate-400" />
                                        Mon Profil
                                    </Link>

                                    {isAdmin && (
                                        <Link to="/admin" className="flex items-center px-4 py-3 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors">
                                            <Squares2X2Icon className="h-5 w-5 mr-3 text-slate-400" />
                                            Dashboard Admin
                                        </Link>
                                    )}
                                </div>

                                <div className="mt-3 pt-3 border-t border-slate-50 px-2">
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center w-full px-4 py-3 text-sm font-black text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                    >
                                        <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
                                        Déconnexion
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;