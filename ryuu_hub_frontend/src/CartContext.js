import React, { createContext, useState, useContext } from 'react';

// Create a new Context for the cart
const CartContext = createContext();

// Create a provider component to wrap around components that need access to the cart state
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Function to add a product to the cart
  const addToCart = (product) => {
    setCartItems(prevItems => {
      // Check if the item already exists in the cart
      const existingItem = prevItems.find(item => item.id === product.id && item.selectedVariation?.id === product.selectedVariation?.id);
      
      if (existingItem) {
        // If it exists, update the quantity
        return prevItems.map(item =>
          (item.id === product.id && item.selectedVariation?.id === product.selectedVariation?.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // If it's a new item, add it to the cart with a quantity of 1
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  // Function to remove an item from the cart
  const removeFromCart = (productId, variationId) => {
    setCartItems(prevItems => prevItems.filter(item => !(item.id === productId && item.selectedVariation?.id === variationId)));
  };

  // Function to clear the entire cart
  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use the cart context
export const useCart = () => {
  return useContext(CartContext);
};
