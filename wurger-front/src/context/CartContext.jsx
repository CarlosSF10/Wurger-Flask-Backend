import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext'; // Importamos el auth para saber qué carrito cargar

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useAuth(); // Obtenemos el usuario del contexto de Auth
    const [cart, setCart] = useState([]);

    // Cargar el carrito cuando el usuario cambie o la app inicie
    useEffect(() => {
        if (user?.id) {
            const storedCart = localStorage.getItem(`cart_${user.id}`);
            setCart(storedCart ? JSON.parse(storedCart) : []);
        }
    }, [user]);

    // Guardar el carrito automáticamente cuando cambie
    useEffect(() => {
        if (user?.id) {
            localStorage.setItem(`cart_${user.id}`, JSON.stringify(cart));
        }
    }, [cart, user]);

    const addToCart = (product) => {
        setCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.id === product.id);
            if (existingItem) {
                return prevCart.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            // Importante: El Dashboard debe enviar 'precio'
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity < 1) return;
        setCart((prevCart) =>
            prevCart.map((item) =>
                item.id === productId ? { ...item, quantity } : item
            )
        );
    };

    const clearCart = () => {
        setCart([]);
        if (user?.id) localStorage.removeItem(`cart_${user.id}`);
    };

    const getCartTotal = () => {
        // Usamos Number() para evitar que sume strings
        return cart.reduce((total, item) => total + (Number(item.precio) * item.quantity), 0);
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                getCartTotal,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);