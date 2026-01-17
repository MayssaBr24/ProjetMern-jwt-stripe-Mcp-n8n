import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { vehicleService } from '../../services/api';
import { PhotoIcon, ArrowLeftIcon, CheckIcon, SparklesIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AddVehicle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);

    // ETAT INITIAL ALIGNÉ SUR TON SCHEMA MONGOOSE
    const [formData, setFormData] = useState({
        make: '', model: '', year: new Date().getFullYear(),
        price: '', mileage: '',
        fuelType: 'essence',        // enum: ['essence', 'diesel', ...]
        transmission: 'manuelle',    // enum: ['manuelle', 'automatique', ...]
        bodyType: 'berline',        // enum: ['berline', 'suv', ...]
        condition: 'occasion-bon',  // enum: ['neuf', 'occasion-excellent', ...]
        color: '', location: '',
        engineSize: '', power: '', co2Emissions: '',
        description: '', doors: 5, seats: 5,
        status: 'available', images: []
    });

    useEffect(() => {
        if (id) fetchVehicleDetails();
    }, [id]);

    const fetchVehicleDetails = async () => {
        try {
            const res = await vehicleService.getById(id);
            const car = res.data.vehicle || res.data;
            setFormData(car);
            if (car.images?.length > 0) setImagePreview(car.images[0].url);
        } catch (error) { toast.error("Erreur de chargement"); }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, imageFile: file });
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleFileUpload = async (file) => {
        const uploadData = new FormData();
        uploadData.append('file', file);
        uploadData.append('upload_preset', 'voitures');
        try {
            const response = await fetch(`https://api.cloudinary.com/v1_1/dyvvgj2s3/image/upload`, { method: 'POST', body: uploadData });
            const data = await response.json();
            return data.secure_url;
        } catch (error) { return null; }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let finalImageUrl = formData.images[0]?.url || "";
            if (formData.imageFile) {
                const uploadedUrl = await handleFileUpload(formData.imageFile);
                if (uploadedUrl) finalImageUrl = uploadedUrl;
            }

            // CONSTRUCTION DU PAYLOAD STRICT
            const payload = {
                ...formData,
                year: Number(formData.year),
                price: Number(formData.price),
                mileage: Number(formData.mileage),
                engineSize: Number(formData.engineSize),
                power: Number(formData.power),
                co2Emissions: Number(formData.co2Emissions),
                doors: Number(formData.doors),
                seats: Number(formData.seats),
                images: finalImageUrl ? [{ url: finalImageUrl, isMain: true }] : []
            };

            delete payload.imageFile; // Nettoyage avant envoi JSON

            if (id) {
                await vehicleService.update(id, payload);
                toast.success("Véhicule mis à jour !");
            } else {
                await vehicleService.create(payload);
                toast.success("Véhicule créé !");
            }
            navigate('/admin/vehicles');
        } catch (error) {
            console.error("Erreur détaillée:", error.response?.data);
            toast.error(error.response?.data?.message || "Erreur de validation");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-10 animate-fadeIn">
            <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
                <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
                    <h1 className="text-2xl font-black">{id ? 'Modifier' : 'Ajouter'} un véhicule</h1>
                    <SparklesIcon className="h-8 w-8 text-blue-400" />
                </div>

                <div className="p-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* COLONNE GAUCHE : IMAGE & SPECIFICATIONS */}
                    <div className="space-y-6">
                        <div className="relative aspect-video rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center group hover:border-blue-500 transition-all">
                            {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover" alt="" /> : <PhotoIcon className="h-12 w-12 text-slate-300" />}
                            <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase">Énergie</label>
                                <select className="w-full p-3 bg-slate-50 rounded-xl border-none font-bold" value={formData.fuelType} onChange={e => setFormData({...formData, fuelType: e.target.value})}>
                                    <option value="essence">Essence</option>
                                    <option value="diesel">Diesel</option>
                                    <option value="électrique">Électrique</option>
                                    <option value="hybride">Hybride</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase">Boite</label>
                                <select className="w-full p-3 bg-slate-50 rounded-xl border-none font-bold" value={formData.transmission} onChange={e => setFormData({...formData, transmission: e.target.value})}>
                                    <option value="manuelle">Manuelle</option>
                                    <option value="automatique">Automatique</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* COLONNE DROITE : FORMULAIRE */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input placeholder="Marque" className="p-4 bg-slate-50 rounded-2xl border-none font-bold focus:ring-2 focus:ring-blue-500" value={formData.make} onChange={e => setFormData({...formData, make: e.target.value})} required />
                            <input placeholder="Modèle" className="p-4 bg-slate-50 rounded-2xl border-none font-bold focus:ring-2 focus:ring-blue-500" value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} required />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="relative">
                                <span className="absolute left-4 top-4 text-slate-400 font-bold">€</span>
                                <input placeholder="Prix" type="number" className="w-full p-4 pl-8 bg-blue-50 text-blue-700 rounded-2xl border-none font-black" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                            </div>
                            <input placeholder="Kilométrage (km)" type="number" className="p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.mileage} onChange={e => setFormData({...formData, mileage: e.target.value})} required />
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <input placeholder="Année" type="number" className="p-3 bg-slate-50 rounded-xl border-none font-bold" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} required />
                            <input placeholder="Couleur" className="p-3 bg-slate-50 rounded-xl border-none font-bold" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} required />
                            <input placeholder="Ville" className="p-3 bg-slate-50 rounded-xl border-none font-bold" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                        </div>

                        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Puissance (ch)</label>
                                <input type="number" className="w-full p-2 bg-slate-100 rounded-lg" value={formData.power} onChange={e => setFormData({...formData, power: e.target.value})} required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Moteur (L)</label>
                                <input type="number" step="0.1" className="w-full p-2 bg-slate-100 rounded-lg" value={formData.engineSize} onChange={e => setFormData({...formData, engineSize: e.target.value})} required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase">CO2 (g/km)</label>
                                <input type="number" className="w-full p-2 bg-slate-100 rounded-lg" value={formData.co2Emissions} onChange={e => setFormData({...formData, co2Emissions: e.target.value})} required />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <select className="p-3 bg-slate-50 rounded-xl font-bold border-none" value={formData.bodyType} onChange={e => setFormData({...formData, bodyType: e.target.value})}>
                                <option value="berline">Berline</option>
                                <option value="suv">SUV</option>
                                <option value="coupe">Coupé</option>
                                <option value="cabriolet">Cabriolet</option>
                            </select>
                            <select className="p-3 bg-slate-50 rounded-xl font-bold border-none" value={formData.condition} onChange={e => setFormData({...formData, condition: e.target.value})}>
                                <option value="neuf">Neuf</option>
                                <option value="occasion-excellent">Excellent État</option>
                                <option value="occasion-bon">Bon État</option>
                                <option value="occasion-moyen">État Moyen</option>
                            </select>
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        <textarea rows="3" placeholder="Description détaillée..." className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 font-medium" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                    </div>
                </div>

                <div className="p-10 bg-slate-50 flex justify-end gap-4">
                    <button type="button" onClick={() => navigate(-1)} className="px-8 py-4 font-bold text-slate-400 hover:text-slate-600">Annuler</button>
                    <button type="submit" disabled={loading} className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-blue-600 transition-all active:scale-95">
                        {loading ? "Chargement..." : <><CheckIcon className="h-6 w-6 inline mr-2" /> Enregistrer</>}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddVehicle;