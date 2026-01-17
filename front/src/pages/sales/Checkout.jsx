import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { cartService, orderService, vehicleService } from '../../services/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
    CreditCardIcon,
    BuildingLibraryIcon,
    LockClosedIcon,
    ShieldCheckIcon,
    ArrowLeftIcon,
    UserIcon,
    MapPinIcon,
    EnvelopeIcon,
    PhoneIcon,
    CheckBadgeIcon,
    WalletIcon
} from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe('votre_cle_test');

const PaymentForm = ({ cart, onSuccess }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('credit_card');
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '',
        shippingAddress: { street: '', city: '', postalCode: '', country: 'France' }
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user) {
            setFormData(prev => ({
                ...prev,
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                phone: user.phone || '',
                shippingAddress: user.address || prev.shippingAddress
            }));
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || processing) return;
        setProcessing(true);

        try {
            const orderData = {
                shippingAddress: formData.shippingAddress,
                paymentMethod,
                deliveryMethod: 'pickup',
                clientInfo: { firstName: formData.firstName, lastName: formData.lastName, email: formData.email, phone: formData.phone }
            };

            const orderResponse = await orderService.create(orderData);
            const order = orderResponse.data.order;

            if (paymentMethod === 'credit_card') {
                const { data } = await orderService.createPaymentIntent({ orderId: order._id });
                const result = await stripe.confirmCardPayment(data.clientSecret, {
                    payment_method: {
                        card: elements.getElement(CardElement),
                        billing_details: { name: `${formData.firstName} ${formData.lastName}` }
                    }
                });

                if (result.error) throw new Error(result.error.message);
                if (result.paymentIntent.status === 'succeeded') {
                    await cartService.clearCart();
                    onSuccess(order._id);
                }
            } else {
                await cartService.clearCart();
                onSuccess(order._id);
            }
        } catch (error) {
            toast.error(error.message || 'Erreur paiement');
        } finally {
            setProcessing(false);
        }
    };

    const totals = cart.totals || { total: 0 };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 animate-fadeIn">

            {/* --- SECTION 1: COORDONNÉES --- */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-blue-600 p-3 rounded-2xl text-white">
                        <UserIcon className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Coordonnées</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Prénom</label>
                        <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom</label>
                        <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Téléphone</label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                    </div>
                </div>
            </div>

            {/* --- SECTION 2: LIVRAISON --- */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-blue-600 p-3 rounded-2xl text-white">
                        <MapPinIcon className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Adresse de livraison</h3>
                </div>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rue / Avenue</label>
                        <input type="text" name="shippingAddress.street" value={formData.shippingAddress.street} onChange={handleChange} required className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ville</label>
                            <input type="text" name="shippingAddress.city" value={formData.shippingAddress.city} onChange={handleChange} required className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Code Postal</label>
                            <input type="text" name="shippingAddress.postalCode" value={formData.shippingAddress.postalCode} onChange={handleChange} className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl transition-all font-bold" />
                        </div>
                    </div>
                </div>
            </div>

            {/* --- SECTION 3: PAIEMENT --- */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-blue-600 p-3 rounded-2xl text-white">
                        <WalletIcon className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Méthode de paiement</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <button type="button" onClick={() => setPaymentMethod('credit_card')} className={`flex items-center gap-4 p-6 rounded-2xl border-2 transition-all ${paymentMethod === 'credit_card' ? 'border-blue-600 bg-blue-50' : 'border-slate-100'}`}>
                        <CreditCardIcon className={`h-8 w-8 ${paymentMethod === 'credit_card' ? 'text-blue-600' : 'text-slate-300'}`} />
                        <div className="text-left">
                            <p className="font-black text-slate-900">Carte Bancaire</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sécurisé par Stripe</p>
                        </div>
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('bank_transfer')} className={`flex items-center gap-4 p-6 rounded-2xl border-2 transition-all ${paymentMethod === 'bank_transfer' ? 'border-blue-600 bg-blue-50' : 'border-slate-100'}`}>
                        <BuildingLibraryIcon className={`h-8 w-8 ${paymentMethod === 'bank_transfer' ? 'text-blue-600' : 'text-slate-300'}`} />
                        <div className="text-left">
                            <p className="font-black text-slate-900">Virement</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Traitement 24-48h</p>
                        </div>
                    </button>
                </div>

                {paymentMethod === 'credit_card' && (
                    <div className="p-6 bg-slate-900 rounded-[2rem] shadow-2xl animate-popIn">
                        <div className="mb-4 flex justify-between items-center">
                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Détails de carte cryptés</span>
                            <LockClosedIcon className="h-4 w-4 text-blue-400" />
                        </div>
                        <div className="bg-white px-4 py-5 rounded-xl">
                            <CardElement options={{ style: { base: { fontSize: '16px', fontWeight: '600', color: '#0f172a', '::placeholder': { color: '#94a3b8' } } } }} />
                        </div>
                    </div>
                )}
            </div>

            <button type="submit" disabled={processing} className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl hover:bg-blue-600 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-3">
                {processing ? <LoadingSpinner size="sm" color="white" /> : <><LockClosedIcon className="h-6 w-6" /> Confirmer le paiement</>}
            </button>
        </form>
    );
};

const Checkout = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCart = async () => {
            try {
                const response = await cartService.getCart();
                if (!response.data?.cart?.items?.length) navigate('/cart');
                setCart(response.data.cart);
            } catch (e) { navigate('/cart'); }
            finally { setLoading(false); }
        };
        loadCart();
    }, [navigate]);

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><LoadingSpinner size="lg" color="blue" /></div>;

    return (
        <div className="min-h-screen bg-slate-50 py-16 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-12">
                    <Link to="/cart" className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold transition-colors">
                        <ArrowLeftIcon className="h-5 w-5" /> Retour
                    </Link>
                    <div className="flex gap-2 items-center text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
                        <ShieldCheckIcon className="h-5 w-5" />
                        <span className="text-xs font-black uppercase tracking-widest">Sécurisation SSL 256-BIT</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-7">
                        <Elements stripe={stripePromise}>
                            <PaymentForm cart={cart} onSuccess={(id) => navigate(`/orders/${id}`)} />
                        </Elements>
                    </div>

                    {/* --- SIDEBAR RÉSUMÉ --- */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-28 space-y-6">
                            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] -mr-20 -mt-20"></div>
                                <h3 className="text-xl font-black mb-8 flex items-center gap-2 relative z-10">Résumé de la commande</h3>

                                <div className="space-y-4 relative z-10">
                                    {cart.items.map((item, idx) => (
                                        <div key={idx} className="flex gap-4 items-center">
                                            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                                                <img src={item.vehicle?.images?.[0]?.url} className="w-full h-full object-cover" alt="" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm truncate">{item.vehicle?.make} {item.vehicle?.model}</p>
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Quantité: {item.quantity}</p>
                                            </div>
                                            <p className="font-black text-blue-400 text-sm">{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(item.priceAtTime)}</p>
                                        </div>
                                    ))}

                                    <div className="h-px bg-white/10 my-6"></div>

                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total à régler</p>
                                            <p className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-white mt-1">
                                                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(cart.totals?.total)}
                                            </p>
                                        </div>
                                        <CheckBadgeIcon className="h-10 w-10 text-blue-500/30" />
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-2 border-dashed border-slate-200 rounded-[2rem] text-center">
                                <p className="text-slate-400 text-xs font-medium">En confirmant, vous acceptez nos conditions générales de vente et de location.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;