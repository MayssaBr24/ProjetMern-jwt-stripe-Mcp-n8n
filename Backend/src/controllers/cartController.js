const Cart = require('../models/Cart');
const Vehicle = require('../models/Vehicle');
const Coupon = require('../models/Coupon');

// @desc    Récupérer le panier de l'utilisateur
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
    try {
        // ✅ CORRIGÉ: req.user._id au lieu de req.user.id
        let cart = await Cart.findOne({ user: req.user._id })
            .populate('items.vehicle', 'make model year price images status');

        if (!cart) {
            // Créer un panier vide si aucun n'existe
            cart = await Cart.create({ user: req.user._id, items: [] });
        }

        const totals = cart.calculateTotal();

        res.status(200).json({
            success: true,
            cart: {
                ...cart.toObject(),
                totals
            }
        });
    } catch (error) {
        console.error('Erreur getCart:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Ajouter un véhicule au panier
// @route   POST /api/cart/items
// @access  Private
exports.addToCart = async (req, res) => {
    try {
        const { vehicleId, quantity = 1, options = {} } = req.body;

        // Validation
        if (!vehicleId) {
            return res.status(400).json({
                success: false,
                message: 'vehicleId est requis'
            });
        }

        // Vérifier le véhicule
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: 'Véhicule non trouvé'
            });
        }

        // Vérifier la disponibilité
        if (vehicle.status !== 'available') {
            return res.status(400).json({
                success: false,
                message: 'Ce véhicule n\'est pas disponible à la vente'
            });
        }

        // ✅ CORRIGÉ: req.user._id
        let cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            cart = await Cart.create({ user: req.user._id, items: [] });
        }

        // Vérifier si le véhicule est déjà dans le panier
        const existingItemIndex = cart.items.findIndex(
            item => item.vehicle.toString() === vehicleId
        );

        if (existingItemIndex > -1) {
            // Mettre à jour la quantité
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Ajouter un nouvel item
            cart.items.push({
                vehicle: vehicleId,
                quantity,
                selectedOptions: options,
                priceAtTime: vehicle.price
            });
        }

        await cart.save();

        // Récupérer le panier avec les détails des véhicules
        const updatedCart = await Cart.findById(cart._id)
            .populate('items.vehicle', 'make model year price images');

        const totals = updatedCart.calculateTotal();

        res.status(200).json({
            success: true,
            message: 'Véhicule ajouté au panier',
            cart: {
                ...updatedCart.toObject(),
                totals
            }
        });
    } catch (error) {
        console.error('Erreur addToCart:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Mettre à jour la quantité d'un item
// @route   PUT /api/cart/items/:itemId
// @access  Private
exports.updateCartItem = async (req, res) => {
    try {
        const { quantity, options } = req.body;

        // ✅ CORRIGÉ: req.user._id
        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Panier non trouvé'
            });
        }

        const itemIndex = cart.items.findIndex(
            item => item._id.toString() === req.params.itemId
        );

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Item non trouvé dans le panier'
            });
        }

        if (quantity !== undefined) {
            if (quantity < 1) {
                // Supprimer l'item si quantité = 0
                cart.items.splice(itemIndex, 1);
            } else {
                cart.items[itemIndex].quantity = quantity;
            }
        }

        if (options) {
            cart.items[itemIndex].selectedOptions = {
                ...cart.items[itemIndex].selectedOptions,
                ...options
            };
        }

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate('items.vehicle', 'make model year price images');

        const totals = updatedCart.calculateTotal();

        res.status(200).json({
            success: true,
            message: 'Panier mis à jour',
            cart: {
                ...updatedCart.toObject(),
                totals
            }
        });
    } catch (error) {
        console.error('Erreur updateCartItem:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Supprimer un item du panier
// @route   DELETE /api/cart/items/:itemId
// @access  Private
exports.removeFromCart = async (req, res) => {
    try {
        // ✅ CORRIGÉ: req.user._id
        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Panier non trouvé'
            });
        }

        const initialLength = cart.items.length;
        cart.items = cart.items.filter(
            item => item._id.toString() !== req.params.itemId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({
                success: false,
                message: 'Item non trouvé dans le panier'
            });
        }

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate('items.vehicle', 'make model year price images');

        const totals = updatedCart.calculateTotal();

        res.status(200).json({
            success: true,
            message: 'Item supprimé du panier',
            cart: {
                ...updatedCart.toObject(),
                totals
            }
        });
    } catch (error) {
        console.error('Erreur removeFromCart:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Vider le panier
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res) => {
    try {
        // ✅ CORRIGÉ: req.user._id
        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Panier non trouvé'
            });
        }

        cart.items = [];
        cart.coupon = null;
        await cart.save();

        res.status(200).json({
            success: true,
            message: 'Panier vidé'
        });
    } catch (error) {
        console.error('Erreur clearCart:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Appliquer un coupon au panier
// @route   POST /api/cart/coupon
// @access  Private
exports.applyCoupon = async (req, res) => {
    try {
        const { code } = req.body;

        if (!code) {
            return res.status(400).json({
                success: false,
                message: 'Code coupon requis'
            });
        }

        const coupon = await Coupon.findOne({
            code: code.toUpperCase(),
            isActive: true
        });

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: 'Coupon invalide ou expiré'
            });
        }

        // ✅ CORRIGÉ: req.user._id
        const cart = await Cart.findOne({ user: req.user._id })
            .populate('items.vehicle');

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Panier non trouvé'
            });
        }

        // Calculer le total du panier
        const totals = cart.calculateTotal();

        // Vérifier si le coupon est valide pour ce montant
        if (!coupon.isValid(totals.subtotal)) {
            return res.status(400).json({
                success: false,
                message: 'Coupon non applicable à ce panier'
            });
        }

        // Appliquer le coupon
        cart.coupon = {
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue
        };

        await cart.save();

        // Recalculer les totaux avec le coupon
        const newTotals = cart.calculateTotal();

        res.status(200).json({
            success: true,
            message: 'Coupon appliqué avec succès',
            discount: newTotals.discount,
            totals: newTotals
        });
    } catch (error) {
        console.error('Erreur applyCoupon:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Retirer un coupon du panier
// @route   DELETE /api/cart/coupon
// @access  Private
exports.removeCoupon = async (req, res) => {
    try {
        // ✅ CORRIGÉ: req.user._id
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Panier non trouvé'
            });
        }

        cart.coupon = null;
        await cart.save();

        const totals = cart.calculateTotal();

        res.status(200).json({
            success: true,
            message: 'Coupon retiré',
            totals
        });
    } catch (error) {
        console.error('Erreur removeCoupon:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};