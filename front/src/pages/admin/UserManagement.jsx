import React, { useState, useEffect } from 'react';
import { clientService } from '../../services/api';
import {
    UserGroupIcon, MagnifyingGlassIcon, PlusIcon,
    PencilSquareIcon, TrashIcon, XMarkIcon,
    ExclamationTriangleIcon, PhoneIcon, EnvelopeIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const UserManagement = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // États pour les Modaux
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [clientToDelete, setClientToDelete] = useState(null);

    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '', status: 'lead',
        address: { street: '', city: '', postalCode: '' }
    });

    useEffect(() => {
        fetchClients();
    }, [search]);

    const fetchClients = async () => {
        try {
            setLoading(true);
            const response = await clientService.getAll({ search });
            setClients(response.data.clients || []);
        } catch (error) {
            toast.error("Erreur de chargement");
        } finally {
            setLoading(false);
        }
    };

    const openModal = (client = null) => {
        if (client) {
            setEditingClient(client);
            setFormData({
                firstName: client.firstName, lastName: client.lastName,
                email: client.email, phone: client.phone, status: client.status,
                address: {
                    street: client.address?.street || '',
                    city: client.address?.city || '',
                    postalCode: client.address?.postalCode || ''
                }
            });
        } else {
            setEditingClient(null);
            setFormData({
                firstName: '', lastName: '', email: '', phone: '', status: 'lead',
                address: { street: '', city: '', postalCode: '' }
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingClient) {
                await clientService.update(editingClient._id, formData);
                toast.success("Client mis à jour");
            } else {
                await clientService.create(formData);
                toast.success("Client créé avec succès");
            }
            setIsModalOpen(false);
            fetchClients();
        } catch (error) {
            toast.error(error.response?.data?.message || "Une erreur est survenue");
        }
    };

    // --- LOGIQUE DE SUPPRESSION AMÉLIORÉE ---
    const confirmDelete = (client) => {
        setClientToDelete(client);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        try {
            await clientService.delete(clientToDelete._id);
            toast.success("Client supprimé définitivement");
            setIsDeleteModalOpen(false);
            fetchClients();
        } catch (error) {
            toast.error("Suppression impossible");
        }
    };

    const getStatusStyle = (status) => {
        const styles = {
            active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
            prospect: 'bg-blue-50 text-blue-700 border-blue-100',
            lead: 'bg-amber-50 text-amber-700 border-amber-100'
        };
        return styles[status] || 'bg-slate-50 text-slate-700 border-slate-100';
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-fadeIn">

            {/* HEADER PRÉMIUM */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
                            <UserGroupIcon className="h-6 w-6 text-white" />
                        </div>
                        Gestion Clients
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Gérez votre base de données clients et prospects.</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="group bg-slate-900 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-blue-600 transition-all shadow-xl active:scale-95"
                >
                    <PlusIcon className="h-5 w-5" />
                    <span className="font-bold">Nouveau Client</span>
                </button>
            </div>

            {/* BARRE DE RECHERCHE DESIGN */}
            <div className="relative group">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                    type="text" placeholder="Rechercher par nom, email ou ville..."
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm font-medium"
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* TABLEAU MODERNE */}
            <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500">
                            <th className="px-8 py-5 text-left text-xs font-black uppercase tracking-widest">Client</th>
                            <th className="px-8 py-5 text-left text-xs font-black uppercase tracking-widest">Contact</th>
                            <th className="px-8 py-5 text-left text-xs font-black uppercase tracking-widest">Statut</th>
                            <th className="px-8 py-5 text-right text-xs font-black uppercase tracking-widest">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                        {clients.map(client => (
                            <tr key={client._id} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                            {client.firstName[0]}{client.lastName[0]}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">{client.firstName} {client.lastName}</p>
                                            <p className="text-xs text-slate-400 font-medium">{client.address?.city || 'Ville non renseignée'}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                                            <EnvelopeIcon className="h-3.5 w-3.5 text-slate-400" /> {client.email}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                                            <PhoneIcon className="h-3.5 w-3.5 text-slate-400" /> {client.phone || '--'}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                        <span className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-tighter border ${getStatusStyle(client.status)}`}>
                                            {client.status}
                                        </span>
                                </td>
                                <td className="px-8 py-5 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => openModal(client)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                                            <PencilSquareIcon className="h-5 w-5" />
                                        </button>
                                        <button onClick={() => confirmDelete(client)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL DE SUPPRESSION MODERNE --- */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl transform animate-popIn">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ExclamationTriangleIcon className="h-10 w-10" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-900 mb-2">Supprimer ?</h2>
                            <p className="text-slate-500 font-medium px-4">
                                Êtes-vous sûr de vouloir supprimer <span className="text-slate-900 font-bold">{clientToDelete?.firstName}</span> ? Cette action est irréversible.
                            </p>
                        </div>
                        <div className="p-6 bg-slate-50 flex gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="flex-1 py-4 bg-white text-slate-600 font-black rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 py-4 bg-red-600 text-white font-black rounded-2xl shadow-lg shadow-red-200 hover:bg-red-700 transition-all active:scale-95"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL FORMULAIRE (AJOUT/ÉDITION) - Version Améliorée */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[150] flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-[3rem] w-full max-w-lg shadow-2xl relative my-auto">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                            <h2 className="text-2xl font-black text-slate-900">{editingClient ? 'Modifier le profil' : 'Ajouter un client'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <XMarkIcon className="h-6 w-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Prénom</label>
                                    <input required type="text" className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-500"
                                           value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Nom</label>
                                    <input required type="text" className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-500"
                                           value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Email Professionnel</label>
                                    <input required type="email" className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-500"
                                           value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Téléphone</label>
                                    <input type="text" className="w-full bg-slate-50 border-none rounded-2xl p-4 font-bold focus:ring-2 focus:ring-blue-500"
                                           value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                                </div>
                            </div>

                            <div className="bg-blue-50/50 p-6 rounded-[2rem] space-y-4">
                                <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest">Localisation</p>
                                <input placeholder="Rue" required type="text" className="w-full bg-white border-none rounded-xl p-3 font-medium shadow-sm"
                                       value={formData.address.street} onChange={(e) => setFormData({...formData, address: {...formData.address, street: e.target.value}})} />
                                <div className="grid grid-cols-2 gap-3">
                                    <input placeholder="Ville" required type="text" className="w-full bg-white border-none rounded-xl p-3 font-medium shadow-sm"
                                           value={formData.address.city} onChange={(e) => setFormData({...formData, address: {...formData.address, city: e.target.value}})} />
                                    <input placeholder="CP" required type="text" className="w-full bg-white border-none rounded-xl p-3 font-medium shadow-sm"
                                           value={formData.address.postalCode} onChange={(e) => setFormData({...formData, address: {...formData.address, postalCode: e.target.value}})} />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Statut du dossier</label>
                                <select className="w-full bg-slate-900 text-white border-none rounded-2xl p-4 font-bold" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                                    <option value="lead">Lead (Nouveau)</option>
                                    <option value="prospect">Prospect (En cours)</option>
                                    <option value="active">Actif (Client)</option>
                                </select>
                            </div>

                            <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-[1.5rem] font-black text-lg shadow-xl shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95">
                                {editingClient ? 'Mettre à jour le profil' : 'Confirmer la création'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;