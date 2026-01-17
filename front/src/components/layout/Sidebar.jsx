// src/components/layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    HomeIcon,
    TruckIcon,
    UserGroupIcon,
    ShoppingCartIcon,
    ChartBarIcon,
    CogIcon,
    CreditCardIcon,
    TagIcon, SparklesIcon,
} from '@heroicons/react/24/outline';

const Sidebar = ({ role = 'client' }) => {
    const clientMenu = [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Véhicules', href: '/vehicles', icon: TruckIcon },
        { name: 'Mon Panier', href: '/cart', icon: ShoppingCartIcon },
        { name: 'Mes Commandes', href: '/orders', icon: CreditCardIcon },
        { name: 'Recommandations IA', href: '/recommendations', icon: SparklesIcon }
    ];

    const adminMenu = [
        { name: 'Dashboard', href: '/admin', icon: HomeIcon },
        { name: 'Véhicules', href: '/admin/vehicles', icon: TruckIcon },
        { name: 'Clients', href: '/admin/clients', icon: UserGroupIcon },
        { name: 'Commandes', href: '/admin/orders', icon: ShoppingCartIcon },
        { name: 'Statistiques', href: '/admin/stats', icon: ChartBarIcon },
        { name: 'Coupons', href: '/admin/coupons', icon: TagIcon },
        { name: 'Paramètres', href: '/admin/settings', icon: CogIcon },
        { name: 'Marketing IA', href: '/admin/marketing', icon: SparklesIcon }
    ];

    const menuItems = role === 'admin' ? adminMenu : clientMenu;

    return (
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
            <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 overflow-y-auto">
                <div className="flex items-center flex-shrink-0 px-4 mb-8">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg"></div>
                    <span className="ml-3 text-xl font-bold text-gray-900">AutoMarket</span>
                    <span className="text-blue-600 font-semibold">Pro</span>
                </div>

                <div className="flex-grow flex flex-col">
                    <nav className="flex-1 px-2 pb-4 space-y-1">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.href}
                                className={({ isActive }) =>
                                    `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                        isActive
                                            ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                    }`
                                }
                            >
                                <item.icon
                                    className={`mr-3 h-5 w-5 ${
                                        location.pathname === item.href
                                            ? 'text-blue-600'
                                            : 'text-gray-400 group-hover:text-gray-500'
                                    }`}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* User profile at bottom */}
                <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
                    <div className="flex items-center">
                        <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                            JD
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-700">John Doe</p>
                            <p className="text-xs text-gray-500">Administrateur</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;