import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartService, vehicleService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
    TrashIcon,
    PlusIcon,
    MinusIcon,
    ArrowRightIcon,
    CreditCardIcon,
    ShieldCheckIcon,
    TruckIcon,
    TicketIcon,
    WrenchScrewdriverIcon,
    MapPinIcon,
    GiftIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Cart = () => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [couponCode, setCouponCode] = useState('');
    const [applyingCoupon, setApplyingCoupon] = useState(false);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const response = await cartService.getCart();
            if (response.data && response.data.success) {
                const cartData = response.data.cart;

                // Hydratation intelligente des données
                if (cartData.items?.length > 0) {
                    const itemsWithDetails = await Promise.all(
                        cartData.items.map(async (item) => {
                            if (item.vehicle?.make) return item; // Déjà complet
                            const vehicleId = item.vehicle?._id || item.vehicle;
                            if (vehicleId) {
                                try {
                                    const vRes = await vehicleService.getById(vehicleId);
                                    return { ...item, vehicle: vRes.data };
                                } catch (e) { return item; }
                            }
                            return item;
                        })
                    );
                    cartData.items = itemsWithDetails;
                }
                setCart(cartData);
            } else {
                setCart({ items: [] });
            }
        } catch (error) {
            toast.error('Erreur chargement panier');
            setCart({ items: [] });
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;
        try {
            await cartService.updateCartItem(itemId, { quantity: newQuantity });
            fetchCart();
        } catch (error) {
            toast.error('Erreur quantité');
        }
    };

    const removeItem = async (itemId) => {
        // Remplacement du window.confirm par un toast interactif ou suppression directe
        try {
            await cartService.removeFromCart(itemId);
            toast.success('Véhicule retiré');
            fetchCart();
        } catch (error) {
            toast.error('Erreur suppression');
        }
    };

    const applyCoupon = async () => {
        if (!couponCode.trim()) return;
        try {
            setApplyingCoupon(true);
            await cartService.applyCoupon({ code: couponCode });
            toast.success('Code validé !');
            setCouponCode('');
            fetchCart();
        } catch (error) {
            toast.error('Code invalide');
        } finally {
            setApplyingCoupon(false);
        }
    };

    const removeCoupon = async () => {
        try {
            await cartService.removeCoupon();
            fetchCart();
        } catch (e) { toast.error('Erreur'); }
    };

    const clearCart = async () => {
        if (window.confirm('Vider tout ?')) {
            await cartService.clearCart();
            fetchCart();
        }
    };

    const formatPrice = (p) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(p);

    if (loading) return <div className="min-h-[600px] flex items-center justify-center"><LoadingSpinner size="lg" color="blue" /></div>;

    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-fadeIn">
                <div className="bg-slate-50 rounded-[3rem] p-16 border border-slate-100 shadow-xl">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-100">
                        <TruckIcon className="h-10 w-10 text-blue-600" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-2">Votre garage est vide</h2>
                    <p className="text-slate-500 mb-8 max-w-md mx-auto">Il est temps de trouver la perle rare parmi notre sélection exclusive.</p>
                    <Link to="/vehicles" className="inline-flex items-center px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-xl hover:-translate-y-1">
                        Découvrir les véhicules <ArrowRightIcon className="h-5 w-5 ml-2" />
                    </Link>
                </div>
            </div>
        );
    }

    // Calculs sécurisés
    const totals = cart.calculateTotal ? cart.calculateTotal() : {
        subtotal: cart.items.reduce((s, i) => s + (i.priceAtTime * i.quantity), 0),
        discount: 0,
        total: cart.items.reduce((s, i) => s + (i.priceAtTime * i.quantity), 0),
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-12 animate-fadeIn">
            <h1 className="text-4xl font-black text-slate-900 mb-10 tracking-tight">Finalisation de commande</h1>

            <div className="flex flex-col lg:flex-row gap-10">

                {/* --- LISTE DES VÉHICULES (GAUCHE) --- */}
                <div className="flex-1 space-y-6">
                    {cart.items.map((item) => (
                        <div key={item._id} className="group bg-white rounded-[2rem] p-4 border border-slate-100 shadow-lg hover:shadow-2xl hover:border-blue-100 transition-all duration-300">
                            <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
                                {/* Image avec effet de zoom */}
                                <div className="w-full md:w-56 h-40 rounded-3xl overflow-hidden relative">
                                    <img
                                        src={item.vehicle?.images?.[0]?.url || 'https://via.placeholder.com/400'}
                                        alt={item.vehicle?.make}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase text-slate-900">
                                        {item.vehicle?.year}
                                    </div>
                                </div>

                                {/* Infos */}
                                <div className="flex-1 w-full md:w-auto p-2">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="text-xl font-black text-slate-900">{item.vehicle?.make} <span className="font-light text-slate-400">{item.vehicle?.model}</span></h3>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Ref: {item.vehicle?._id?.slice(-6)}</p>
                                        </div>
                                        <p className="text-xl font-black text-blue-600">{formatPrice(item.priceAtTime)}</p>
                                    </div>

                                    {/* Badges Options */}
                                    <div className="flex flex-wrap gap-2 my-4">
                                        <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold flex items-center gap-1">
                                            <WrenchScrewdriverIcon className="h-3 w-3" />
                                            Garantie: {item.selectedOptions?.warranty || 'Standard'}
                                        </span>
                                        <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold flex items-center gap-1">
                                            <MapPinIcon className="h-3 w-3" />
                                            Livraison: {item.selectedOptions?.delivery || 'Sur place'}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                                        <div className="flex items-center bg-slate-50 rounded-xl p-1">
                                            <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="p-2 hover:bg-white rounded-lg transition-colors"><MinusIcon className="h-4 w-4" /></button>
                                            <span className="px-4 font-bold text-sm">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="p-2 hover:bg-white rounded-lg transition-colors"><PlusIcon className="h-4 w-4" /></button>
                                        </div>
                                        <button onClick={() => removeItem(item._id)} className="text-red-400 hover:text-red-600 font-bold text-xs uppercase flex items-center gap-1 hover:bg-red-50 px-3 py-2 rounded-lg transition-all">
                                            <TrashIcon className="h-4 w-4" /> Supprimer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    <button onClick={clearCart} className="text-slate-400 hover:text-red-500 text-sm font-bold flex items-center gap-2 mx-auto mt-4 transition-colors">
                        <TrashIcon className="h-4 w-4" /> Vider tout le panier
                    </button>
                </div>

                {/* --- RÉCAPITULATIF (DROITE - STICKY) --- */}
                <div className="lg:w-[400px]">
                    <div className="sticky top-28 space-y-6">

                        {/* Carte Sombre "Dark Glass" */}
                        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-slate-300 relative overflow-hidden">
                            {/* Effet d'arrière-plan */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-[80px] -mr-16 -mt-16"></div>

                            <h3 className="text-xl font-black mb-8 relative z-10 flex items-center gap-2">
                                <CreditCardIcon className="h-6 w-6 text-blue-400" /> Récapitulatif
                            </h3>

                            <div className="space-y-4 relative z-10">
                                <div className="flex justify-between text-slate-300 text-sm font-medium">
                                    <span>Sous-total</span>
                                    <span>{formatPrice(totals.subtotal)}</span>
                                </div>
                                {cart.coupon?.code && (
                                    <div className="flex justify-between text-emerald-400 text-sm font-bold">
                                        <span className="flex items-center gap-1"><TicketIcon className="h-4 w-4" /> Remise ({cart.coupon.code})</span>
                                        <span>-{formatPrice(totals.discount)}</span>
                                    </div>
                                )}
                                <div className="h-px bg-white/10 my-4"></div>
                                <div className="flex justify-between items-end">
                                    <span className="text-slate-300 font-bold">Total TTC</span>
                                    <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white">
                                        {formatPrice(totals.total)}
                                    </span>
                                </div>
                            </div>

                            {/* Section Code Promo */}
                            <div className="mt-8 relative z-10">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Code Privilège</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        placeholder="PROMO2024"
                                        className="bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 w-full"
                                    />
                                    <button
                                        onClick={applyCoupon}
                                        disabled={!couponCode || applyingCoupon}
                                        className="bg-blue-600 hover:bg-blue-500 px-4 rounded-xl font-bold transition-colors disabled:opacity-50"
                                    >
                                        <ArrowRightIcon className="h-5 w-5" />
                                    </button>
                                </div>
                                {cart.coupon?.code && (
                                    <button onClick={removeCoupon} className="text-xs text-red-400 mt-2 font-bold hover:underline">
                                        Retirer le code actuel
                                    </button>
                                )}
                            </div>

                            <Link to="/checkout" className="block w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-center mt-8 hover:bg-blue-50 transition-all active:scale-95 shadow-lg shadow-white/10">
                                Procéder au paiement
                            </Link>
                        </div>

                        {/* Carte Confiance */}
                        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-lg flex items-center gap-4">
                            <div className="bg-emerald-50 p-3 rounded-full">
                                <ShieldCheckIcon className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="font-black text-slate-900 text-sm">Paiement Sécurisé</p>
                                <p className="text-xs text-slate-500 font-medium">Transactions cryptées SSL 256-bit</p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;