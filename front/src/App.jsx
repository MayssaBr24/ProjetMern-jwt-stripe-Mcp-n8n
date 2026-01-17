import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Layouts
import ClientLayout from './components/layout/ClientLayout';

// Pages Communes & Auth
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

// Pages Véhicules (Partagées ou spécifiques)
import Vehicles from './pages/vehicles/Vehicles';
import VehicleDetail from './pages/vehicles/VehicleDetail';
import AddVehicle from './pages/vehicles/AddVehicle';

// Pages Ventes
import Cart from './pages/sales/Cart';
import Checkout from './pages/sales/Checkout';
import Orders from './pages/sales/Orders';

// Pages Admin Spécifiques
import UserManagement from './pages/admin/UserManagement';
import Marketing from './pages/admin/Marketing';
import Home from './pages/Home'; // <--- Importe la nouvelle page
// IA Components
import Recommendations from './pages/ai/Recommendations';

// CHATBOT - AJOUTER CET IMPORT
import ChatbotWidget from './components/Chatbot/ChatbotWidget.jsx'; // À créer ce chemin

const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) return <Navigate to="/login" />;
    if (requireAdmin && user.role !== 'admin') return <Navigate to="/dashboard" />;
    return children;
};
function App() {
    return (
        <AuthProvider>
            <Router>
                <Toaster position="top-right" />
                <ChatbotWidget />

                <Routes>
                    {/* 1. Page d'accueil publique - ACCESSIBLE À TOUS */}
                    <Route path="/" element={<Home />} />

                    {/* 2. AUTH */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* 3. INTERFACE CLIENT (PROTÉGÉE) */}
                    {/* On utilise un path vide "" pour éviter le conflit avec "/" */}
                    <Route path="" element={
                        <ProtectedRoute>
                            <ClientLayout />
                        </ProtectedRoute>
                    }>
                        {/* On ne met plus "index" sur "/" pour ne pas écraser Home */}
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="vehicles" element={<Vehicles />} />
                        <Route path="vehicles/:id" element={<VehicleDetail />} />
                        <Route path="cart" element={<Cart />} />
                        <Route path="checkout" element={<Checkout />} />
                        <Route path="orders" element={<Orders />} />
                        <Route path="recommendations" element={<Recommendations />} />
                    </Route>

                    {/* 4. INTERFACE ADMIN */}
                    <Route path="/admin" element={
                        <ProtectedRoute requireAdmin>
                            <ClientLayout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<Dashboard />} />
                        <Route path="vehicles" element={<Vehicles isAdmin={true} />} />
                        <Route path="vehicles/add" element={<AddVehicle />} />
                        <Route path="vehicles/edit/:id" element={<AddVehicle />} />
                        <Route path="vehicles/:id" element={<VehicleDetail isAdmin={true} />} />
                        <Route path="users" element={<UserManagement />} />
                        <Route path="marketing" element={<Marketing />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}
export default App;