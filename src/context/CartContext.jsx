import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (book, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === book.id);
      if (existing) {
        const newQty = existing.quantity + qty;
        if (newQty > (book.stockQuantity || 99)) {
          toast.warn('Not enough stock!');
          return prev;
        }
        toast.success(`Updated "${book.title}" quantity`);
        return prev.map(i => i.id === book.id ? { ...i, quantity: newQty } : i);
      }
      toast.success(`"${book.title}" added to cart!`);
      return [...prev, { ...book, quantity: qty }];
    });
  };

  const removeFromCart = (bookId) => {
    setCart(prev => prev.filter(i => i.id !== bookId));
  };

  const updateQty = (bookId, qty) => {
    if (qty < 1) { removeFromCart(bookId); return; }
    setCart(prev => prev.map(i => i.id === bookId ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => setCart([]);

  const cartCount   = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal   = cart.reduce((s, i) => s + (i.price || 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
