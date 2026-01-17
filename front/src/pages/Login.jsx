import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
    EyeIcon,
    EyeSlashIcon,
    KeyIcon,
    ArrowRightIcon,
    ShieldCheckIcon
} from '@heroicons/react/24/solid';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await login(email, password);
        if (result.success) {
            toast.success('Ravi de vous revoir !');
            navigate('/dashboard');
        } else {
            toast.error(result.error || 'Identifiants invalides');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-white flex overflow-hidden">

            {/* --- PARTIE GAUCHE : FORMULAIRE --- */}
            <div className="w-full lg:w-[450px] p-8 md:p-16 flex flex-col justify-center relative z-10 bg-white">
                <div className="mb-12">
                    {/* LOGO COHÉRENT AVEC LE FOOTER */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-200">
                            <KeyIcon className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-2xl font-black text-slate-900 tracking-tighter uppercase">
                                AutoMarket<span className="text-blue-600">Pro</span>
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 tracking-[0.3em] uppercase">Location & Vente</span>
                        </div>
                    </div>

                    <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Connexion</h2>
                    <p className="text-slate-500 font-medium">Accédez à votre garage virtuel et gérez vos véhicules.</p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-400 uppercase ml-2 tracking-widest">Email professionnel</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-900"
                            placeholder="nom@exemple.com"
                        />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between px-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Mot de passe</label>
                            <a href="#" className="text-[11px] font-black text-blue-600 uppercase">Oublié ?</a>
                        </div>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-900"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg shadow-2xl shadow-slate-200 hover:bg-blue-600 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70"
                    >
                        {loading ? 'Authentification...' : (
                            <>Démarrer la session <ArrowRightIcon className="h-5 w-5" /></>
                        )}
                    </button>
                </form>

                <div className="mt-12 text-center">
                    <p className="text-slate-500 font-medium">Pas encore membre ?</p>
                    <Link to="/register" className="text-slate-900 font-black border-b-2 border-blue-500 hover:text-blue-600 transition-colors">
                        Créer un compte gratuitement
                    </Link>
                </div>

                <div className="mt-auto pt-8 flex items-center gap-2 text-slate-400">
                    <ShieldCheckIcon className="h-5 w-5 text-emerald-500" />
                    <span className="text-xs font-bold uppercase tracking-widest">Connexion sécurisée SSL</span>
                </div>
            </div>

            {/* --- PARTIE DROITE : VISUEL VOITURE ANIMÉE --- */}
            <div className="hidden lg:block relative flex-1 bg-slate-900">
                {/* Overlay dégradé pour le style */}
                <div className="absolute inset-0 z-10 bg-gradient-to-tr from-slate-900 via-slate-900/20 to-transparent"></div>

                {/* VIDEO OU IMAGE DE VOITURE EN MOUVEMENT */}
                <img
                    src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1920"
                    className="absolute inset-0 w-full h-full object-cover animate-cinematicDrift"
                    alt="Luxe Car"
                />

                {/* TEXTE FLOTTANT SUR L'IMAGE */}
                <div className="absolute bottom-20 left-20 z-20 max-w-lg">
                    <div className="bg-blue-600 w-12 h-1.5 mb-6 rounded-full"></div>
                    <h3 className="text-6xl font-black text-white leading-tight mb-6">
                        Prenez le <br/>
                        <span className="text-blue-500">Volant</span> de votre <br/> destin.
                    </h3>
                    <div className="flex gap-10">
                        <div>
                            <p className="text-3xl font-black text-white">+500</p>
                            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Modèles Premium</p>
                        </div>
                        <div>
                            <p className="text-3xl font-black text-white">24/7</p>
                            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Support Expert</p>
                        </div>
                    </div>
                </div>

                {/* Effet de particules ou mouvement (Optionnel via CSS) */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
            </div>
        </div>
    );
};

export default Login;