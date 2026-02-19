import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { SERVICES } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState({ items: [], total_price: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            fetchCart();
        } else {
            setCart({ items: [], total_price: 0 });
        }
    }, [user]);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const response = await api.get(`${SERVICES.CART}/cart`);
            setCart(response.data);
        } catch (error) {
            console.error("Error fetching cart:", error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (product_id, quantity) => {
        try {
            await api.post(`${SERVICES.CART}/cart/add`, { product_id, quantity });
            await fetchCart();
        } catch (error) {
            console.error("Error adding to cart:", error);
            throw error;
        }
    };

    const removeFromCart = async (product_id) => {
        try {
            await api.post(`${SERVICES.CART}/cart/remove`, { product_id });
            await fetchCart();
        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    };

    const clearCart = () => {
        setCart({ items: [], total_price: 0 });
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, fetchCart, clearCart, loading }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
