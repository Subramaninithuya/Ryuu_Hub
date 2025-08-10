// src/Checkout.js
import React, { useState, useEffect } from 'react';
import { useCart } from './CartContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const Checkout = () => {
    const { cartItems, clearCart } = useCart();
    const navigate = useNavigate();
    const [shippingDetails, setShippingDetails] = useState({
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        phone_number: '',
    });
    const [paymentMethod, setPaymentMethod] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setIsLoggedIn(true);
            try {
                const decoded = jwtDecode(token);
                setUserId(decoded.user.id);
                // Fetch user profile and pre-fill address
                fetchUserProfile(decoded.user.id, token);
            } catch (error) {
                console.error("Invalid token:", error);
                setIsLoggedIn(false);
            }
        } else {
            setIsLoggedIn(false);
            navigate('/login');
        }
    }, [navigate]);

    const fetchUserProfile = async (id, token) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/users/profile`, {
                headers: { 'x-auth-token': token }
            });
            const userData = res.data;
            setShippingDetails({
                address_line1: userData.address_line1 || '',
                address_line2: userData.address_line2 || '',
                city: userData.city || '',
                state: userData.state || '',
                postal_code: userData.postal_code || '',
                phone_number: userData.phone_number || '',
            });
        } catch (error) {
            console.error("Failed to fetch user profile:", error);
        }
    };

    const handleAddressChange = (e) => {
        setShippingDetails({ ...shippingDetails, [e.target.name]: e.target.value });
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        
        if (!paymentMethod) {
            alert("Please select a payment method.");
            return;
        }

        if (Object.values(shippingDetails).some(detail => !detail)) {
            alert("Please fill in all shipping details.");
            return;
        }

        // Simulating an online payment
        alert(`Initiating payment via ${paymentMethod}...`);
        
        // This is a placeholder for actual payment gateway integration
        // We'll simulate a successful payment here.
        const isPaymentSuccessful = true; 

        if (isPaymentSuccessful) {
            try {
                const token = localStorage.getItem('token');
                const orderData = {
                    shippingDetails,
                    paymentMethod,
                    cartItems,
                    totalAmount: cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
                };

                // Place the order
                const res = await axios.post('http://localhost:5000/api/orders', orderData, {
                    headers: { 'x-auth-token': token }
                });

                alert('Payment successful and order placed! 🎉');
                clearCart();
                navigate('/order-success', { state: { orderId: res.data.orderId } }); // Redirect to a success page
            } catch (error) {
                console.error('Order placement failed:', error);
                alert('Order placement failed. Please try again.');
            }
        } else {
            alert('Payment failed. Please try again.');
        }
    };

    const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

    if (!isLoggedIn) {
        return <div className="text-center mt-10">Redirecting to login...</div>;
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-bold text-center mb-8">Checkout</h1>
            <div className="flex flex-col lg:flex-row gap-8">
                
                {/* Shipping and Payment Form */}
                <div className="lg:w-2/3 bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold mb-4">Shipping Details</h2>
                    <p className="mb-4 text-gray-600">Your address is pre-filled from your profile. You can edit it if needed.</p>
                    <form onSubmit={handlePaymentSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Address Line 1</label>
                                <input type="text" name="address_line1" value={shippingDetails.address_line1} onChange={handleAddressChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Address Line 2</label>
                                <input type="text" name="address_line2" value={shippingDetails.address_line2} onChange={handleAddressChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">City</label>
                                <input type="text" name="city" value={shippingDetails.city} onChange={handleAddressChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">State</label>
                                <input type="text" name="state" value={shippingDetails.state} onChange={handleAddressChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Postal Code</label>
                                <input type="text" name="postal_code" value={shippingDetails.postal_code} onChange={handleAddressChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                                <input type="text" name="phone_number" value={shippingDetails.phone_number} onChange={handleAddressChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold mb-4">Payment Method</h2>
                        <div className="space-y-2 mb-6">
                            <label className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-gray-50">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="UPI"
                                    checked={paymentMethod === 'UPI'}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                                    required
                                />
                                <span>UPI (Google Pay, PhonePe, etc.)</span>
                            </label>
                            <label className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-gray-50">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="Credit Card"
                                    checked={paymentMethod === 'Credit Card'}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                                    required
                                />
                                <span>Credit/Debit Card</span>
                            </label>
                            <label className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-gray-50">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="Net Banking"
                                    checked={paymentMethod === 'Net Banking'}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                                    required
                                />
                                <span>Net Banking</span>
                            </label>
                        </div>
                        
                        <button type="submit" className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200">
                            Pay Now: ₹{subtotal.toFixed(2)}
                        </button>
                    </form>
                </div>
                
                {/* Order Summary (on the side) */}
                <div className="lg:w-1/3 bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold mb-4">Your Order</h2>
                    <div className="space-y-2">
                        {cartItems.map(item => (
                            <div key={`${item.id}-${item.variationId}`} className="flex justify-between items-center pb-2 border-b">
                                <span className="text-gray-600">{item.name} ({item.quantity})</span>
                                <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2 mt-4 pt-4 border-t">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Shipping:</span>
                            <span className="font-semibold">FREE</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold pt-4 border-t mt-4">
                            <span>Total:</span>
                            <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Checkout;