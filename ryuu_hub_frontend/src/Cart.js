import React from 'react';
import { useCart } from './CartContext';
import { FaTrashAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom'; // Import Link

const Cart = () => {
  const { cartItems, removeFromCart, clearCart } = useCart();

  // Calculate the subtotal of all items in the cart
  const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  // Total is now just the subtotal, as tax and shipping are removed.
  const total = subtotal;

  if (cartItems.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen text-2xl font-semibold text-gray-500">
        Your cart is empty. Start shopping!
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 bg-gray-100 min-h-screen">
      <h1 className="text-4xl font-extrabold text-center mb-8 text-gray-900">Your Shopping Cart</h1>
      
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items Section */}
        <div className="lg:w-2/3 bg-white p-6 rounded-lg shadow-xl">
          {cartItems.map((item, index) => (
            <div key={`${item.id}-${item.selectedVariation?.id || index}`} className="flex items-center justify-between border-b last:border-b-0 py-4">
              <div className="flex items-center space-x-4">
                <img 
                  src={item.image_url} 
                  alt={item.name} 
                  className="w-24 h-24 object-cover rounded-md shadow-md" 
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-lg text-gray-800">{item.name}</span>
                  <span className="text-gray-500 text-sm">
                    {item.selectedVariation?.name ? `${item.selectedVariation.name}: ` : ''}
                    {item.selectedVariation?.value || 'Default'}
                  </span>
                  <span className="text-gray-700 font-bold">₹{item.price.toFixed(2)} x {item.quantity}</span>
                </div>
              </div>
              <button
                onClick={() => removeFromCart(item.id, item.selectedVariation?.id)}
                className="p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                aria-label="Remove item"
              >
                <FaTrashAlt size={20} />
              </button>
            </div>
          ))}
          <div className="mt-6 flex justify-end">
            <button
              onClick={clearCart}
              className="px-4 py-2 text-red-500 border border-red-500 rounded-md hover:bg-red-50 transition-colors duration-200"
            >
              Clear Cart
            </button>
          </div>
        </div>

        {/* Order Summary Section */}
        <div className="lg:w-1/3 bg-white p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Order Summary</h2>
          <div className="space-y-2 text-gray-700">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {/* Tax and Shipping sections are removed */}
            <hr className="my-2 border-gray-200" />
            <div className="flex justify-between font-bold text-xl text-gray-900">
              <span>Total:</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
          {/* Use Link to navigate to the Checkout page */}
          <Link to="/checkout"
            className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-md font-bold hover:bg-blue-700 transition-colors duration-200 shadow-lg block text-center"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;