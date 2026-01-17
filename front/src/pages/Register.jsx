import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Mail, Phone, MapPin, Lock, ArrowRight,
    ArrowLeft, CheckCircle2, ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '',
        password: '', confirmPassword: '',
        address: { street: '', city: '', postalCode: '', country: 'France' }
    });

    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev, [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            toast.error('Les mots de passe ne correspondent pas');
            return;
        }
        setLoading(true);
        const result = await register(formData);
        if (result.success) {
            toast.success('Bienvenue dans l\'aventure !');
            navigate('/dashboard');
        } else {
            toast.error(result.error || 'Erreur lors de l\'inscription');
        }
        setLoading(false);
    };

    const inputStyle = "w-full pl-10 pr-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none backdrop-blur-sm";
    const labelStyle = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 ml-1";

    return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-100 via-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-200/30 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-200/30 blur-[120px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-xl"
            >
                <div className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white/50 overflow-hidden">

                    {/* Header Progress Bar */}
                    <div className="h-1.5 w-full bg-slate-100 flex">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className={`h-full transition-all duration-500 ${step >= i ? 'bg-indigo-600 w-1/3' : 'w-0'}`} />
                        ))}
                    </div>

                    <div className="p-8 sm:p-12">
                        <header className="mb-10 text-center">
                            <motion.div
                                initial={{ scale: 0.5 }}
                                animate={{ scale: 1 }}
                                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 mb-4"
                            >
                                <ShieldCheck size={32} />
                            </motion.div>
                            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Créer un compte</h2>
                            <p className="text-slate-500 mt-2">Étape {step} sur 3 • {step === 1 ? 'Identité' : step === 2 ? 'Localisation' : 'Sécurité'}</p>
                        </header>

                        <form onSubmit={handleSubmit}>
                            <AnimatePresence mode="wait">
                                {step === 1 && (
                                    <motion.div
                                        key="step1"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="relative">
                                                <label className={labelStyle}>Prénom</label>
                                                <User className="absolute left-3 top-9 text-slate-400" size={18} />
                                                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className={inputStyle} placeholder="Jean" />
                                            </div>
                                            <div className="relative">
                                                <label className={labelStyle}>Nom</label>
                                                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className={inputStyle} placeholder="Dupont" />
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <label className={labelStyle}>Email</label>
                                            <Mail className="absolute left-3 top-9 text-slate-400" size={18} />
                                            <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputStyle} placeholder="jean@exemple.com" />
                                        </div>
                                        <div className="relative">
                                            <label className={labelStyle}>Téléphone</label>
                                            <Phone className="absolute left-3 top-9 text-slate-400" size={18} />
                                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className={inputStyle} placeholder="06..." />
                                        </div>
                                    </motion.div>
                                )}

                                {step === 2 && (
                                    <motion.div
                                        key="step2"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="relative">
                                            <label className={labelStyle}>Adresse</label>
                                            <MapPin className="absolute left-3 top-9 text-slate-400" size={18} />
                                            <input type="text" name="address.street" value={formData.address.street} onChange={handleChange} required className={inputStyle} placeholder="Rue de la paix" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelStyle}>Ville</label>
                                                <input type="text" name="address.city" value={formData.address.city} onChange={handleChange} required className={inputStyle} placeholder="Paris" />
                                            </div>
                                            <div>
                                                <label className={labelStyle}>Code Postal</label>
                                                <input type="text" name="address.postalCode" value={formData.address.postalCode} onChange={handleChange} required className={inputStyle} placeholder="75000" />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {step === 3 && (
                                    <motion.div
                                        key="step3"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="relative">
                                            <label className={labelStyle}>Mot de passe</label>
                                            <Lock className="absolute left-3 top-9 text-slate-400" size={18} />
                                            <input type="password" name="password" value={formData.password} onChange={handleChange} required className={inputStyle} placeholder="••••••••" />
                                        </div>
                                        <div className="relative">
                                            <label className={labelStyle}>Confirmation</label>
                                            <Lock className="absolute left-3 top-9 text-slate-400" size={18} />
                                            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className={inputStyle} placeholder="••••••••" />
                                        </div>
                                        <div className="flex items-center gap-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                                            <input type="checkbox" required className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                            <span className="text-sm text-slate-600">J'accepte les conditions d'utilisation</span>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="mt-10 flex flex-col gap-4">
                                <div className="flex gap-4">
                                    {step > 1 && (
                                        <button
                                            type="button"
                                            onClick={prevStep}
                                            className="flex-1 px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                                        >
                                            <ArrowLeft size={20} /> Retour
                                        </button>
                                    )}
                                    {step < 3 ? (
                                        <button
                                            type="button"
                                            onClick={nextStep}
                                            className="flex-[2] px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                                        >
                                            Continuer <ArrowRight size={20} />
                                        </button>
                                    ) : (
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-[2] px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {loading ? "Création..." : "Terminer l'inscription"} <CheckCircle2 size={20} />
                                        </button>
                                    )}
                                </div>
                                <p className="text-center text-slate-500 text-sm">
                                    Déjà membre ? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Se connecter</Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;