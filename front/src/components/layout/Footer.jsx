import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    PhoneIcon,
    EnvelopeIcon,
    MapPinIcon,
    KeyIcon, // Pour symboliser la location/possession
    ShoppingBagIcon,
    TableCellsIcon
} from '@heroicons/react/24/solid';

const Footer = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    return (
        <footer className="bg-[#0f172a] text-white border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

                    {/* COLONNE 1 : LOGO & MISSION */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                {/* LOGO SIGNIFICATIF : Icône de clé ou voiture stylisée */}
                                <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20 rotate-3 group-hover:rotate-0 transition-transform">
                                    <KeyIcon className="h-6 w-6 text-white" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-indigo-400 rounded-full border-2 border-[#0f172a]"></div>
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="text-xl font-black tracking-tighter uppercase">AutoMarket</span>
                                <span className="text-[10px] font-bold text-blue-400 tracking-[0.3em] uppercase">Location & Vente</span>
                            </div>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Leader de la mobilité premium. Nous simplifions l'accès aux meilleurs véhicules du marché avec un service clé en main.
                        </p>
                    </div>

                    {/* COLONNE 2 : NAVIGATION (Adaptative) */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6">Menu Principal</h3>
                        <ul className="grid grid-cols-1 gap-4">
                            <li>
                                <Link to="/vehicles" className="text-slate-300 hover:text-blue-400 font-bold transition-colors flex items-center gap-2 text-sm">
                                    Catalogue Véhicules
                                </Link>
                            </li>
                            {isAdmin ? (
                                <li>
                                    <Link to="/admin" className="text-blue-400 hover:text-blue-300 font-bold transition-colors flex items-center gap-2 text-sm">
                                        <TableCellsIcon className="h-4 w-4" /> Administration Stock
                                    </Link>
                                </li>
                            ) : (
                                <li>
                                    <Link to="/cart" className="text-slate-300 hover:text-blue-400 font-bold transition-colors flex items-center gap-2 text-sm">
                                        <ShoppingBagIcon className="h-4 w-4" /> Mon Panier
                                    </Link>
                                </li>
                            )}
                            <li>
                                <Link to="/orders" className="text-slate-300 hover:text-blue-400 font-bold transition-colors text-sm">
                                    {isAdmin ? 'Ventes Réalisées' : 'Suivi Commandes'}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* COLONNE 3 : CONTACT DIRECT */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6">Contact Rapide</h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <MapPinIcon className="h-5 w-5 text-blue-500 shrink-0" />
                                <span className="text-sm text-slate-300 font-medium">123 Boulevard de l'Auto, 75000 Paris</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <PhoneIcon className="h-5 w-5 text-blue-500 shrink-0" />
                                <span className="text-sm text-slate-300 font-bold">+33 (0)1 45 67 89 00</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <EnvelopeIcon className="h-5 w-5 text-blue-500 shrink-0" />
                                <span className="text-sm text-slate-300 font-medium">contact@automarket.pro</span>
                            </div>
                        </div>
                    </div>

                </div>

                {/* LIGNE DE COPYRIGHT */}
                <div className="mt-16 pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">
                        © {new Date().getFullYear()} AutoMarket Pro — Tous droits réservés
                    </p>
                    <div className="flex gap-8 text-[11px] font-black uppercase tracking-tighter text-slate-500">
                        <Link to="/legal" className="hover:text-white transition-colors">Mentions Légales</Link>
                        <Link to="/privacy" className="hover:text-white transition-colors">Confidentialité</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;