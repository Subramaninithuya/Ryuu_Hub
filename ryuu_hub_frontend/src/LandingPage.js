import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaWhatsapp } from 'react-icons/fa'; // WhatsApp icon

// பின்னணிப் படங்களை இறக்குமதி செய்யவும்
import back1 from './back1.jpg';
import back2 from './back2.jpg';
import back3 from './back3.jpg';

// Define backgrounds with their display durations
const backgroundsData = [
    { image: back1, duration: 30000 }, // 30 seconds
    { image: back2, duration: 4000 },  // 4 seconds
    { image: back3, duration: 4000 },  // 4 seconds
];

const LandingPage = () => {
    const navigate = useNavigate();
    const [currentBackgroundIndex, setCurrentBackgroundIndex] = useState(0);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [errorProducts, setErrorProducts] = useState(null);

    // Effect to check login status
    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsLoggedIn(!!token); // Set isLoggedIn to true if token exists
    }, []);

    // Effect for background image rotation with dynamic durations
    useEffect(() => {
        const { duration } = backgroundsData[currentBackgroundIndex];
        const interval = setInterval(() => {
            setCurrentBackgroundIndex((prevIndex) => (prevIndex + 1) % backgroundsData.length);
        }, duration);

        return () => clearInterval(interval);
    }, [currentBackgroundIndex]);

    // Effect to fetch products and categories
    useEffect(() => {
        const fetchProducts = async () => {
            setLoadingProducts(true);
            setErrorProducts(null);
            try {
                const res = await axios.get('http://localhost:5000/api/products');
                setProducts(res.data);
            } catch (err) {
                console.error('Error fetching products for landing page:', err);
                setErrorProducts('Error fetching products.');
            } finally {
                setLoadingProducts(false);
            }
        };
        fetchProducts();
    }, []);

    // Group products by category
    const productsByCategory = products.reduce((acc, product) => {
        const category = product.category || 'Uncategorized';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(product);
        return acc;
    }, {});

    const currentBackground = backgroundsData[currentBackgroundIndex].image;

    return (
        <div className="flex flex-col min-h-screen font-sans"> {/* Changed to flex-col to stack sections */}
            {/* Main Landing Page Section - Full viewport height */}
            <div className="min-h-screen text-white transition-all duration-1000 overflow-hidden flex flex-col md:flex-row">
                {/* Conditional rendering for the first background (split screen) */}
                {currentBackgroundIndex === 0 ? (
                    <>
                        {/* Image section */}
                        <div
                            className="w-full md:w-1/2 bg-cover bg-center transition-all duration-1000"
                            style={{
                                backgroundImage: `url(${currentBackground})`,
                            }}
                        ></div>
                        {/* Text section with white background */}
                        <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 md:p-16 bg-white text-gray-800">
                            <div className="text-center">
                                <h1 className="text-5xl md:text-6xl font-black mb-4 animate-fadeInDown tracking-wide">Ryuu_Hub</h1>
                                <h2 className="text-xl md:text-2xl mb-8 font-semibold italic animate-fadeInUp">Your Gateway to Thoughtful Gifting!</h2>
                                <p className="text-md md:text-lg font-normal leading-relaxed mb-12 animate-fadeInUp">
                                    Discover a world of unique and customized gifts. From personalized photo frames and mobile cases to the latest gadgets, we craft every product with care and deliver it with joy to make every moment memorable.
                                </p>
                                {/* Login/Register buttons visible only if not logged in */}
                                {!isLoggedIn && (
                                    <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6 animate-fadeInUp">
                                        <button
                                            onClick={() => navigate('/login')}
                                            className="px-8 py-4 bg-blue-600 text-white font-bold text-lg rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50"
                                        >
                                            Login
                                        </button>
                                        <button
                                            onClick={() => navigate('/register')}
                                            className="px-8 py-4 bg-gray-200 text-blue-600 font-bold text-lg rounded-full shadow-lg hover:bg-gray-300 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50"
                                        >
                                            Register
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    // Full-screen background for back2 and back3
                    <div
                        className="relative inset-0 w-full flex-grow bg-cover bg-center transition-all duration-1000"
                        style={{
                            backgroundImage: `url(${currentBackground})`,
                        }}
                    ></div>
                )}
            </div>

            {/* Shop Categories and Products Section - This will be below the first section and require scrolling */}
            <div className="container mx-auto p-8 bg-white text-gray-800">
                <h2 className="text-4xl font-bold mb-8 text-center text-blue-700">Explore Our Products</h2>
                {loadingProducts ? (
                    <div className="text-center text-lg">Loading products...</div>
                ) : errorProducts ? (
                    <div className="text-center text-red-500 text-lg">{errorProducts}</div>
                ) : (
                    Object.keys(productsByCategory).map((category) => (
                        <div key={category} className="mb-12">
                            <h3 className="text-3xl font-semibold mb-6 capitalize text-blue-600 border-b-2 border-blue-300 pb-2">
                                {category}
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {productsByCategory[category].map((product) => (
                                    <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden transform transition-transform duration-300 hover:scale-105">
                                        <img
                                            src={product.image_url ? `http://localhost:5000${product.image_url}` : 'https://placehold.co/400x300/E0E0E0/333333?text=No+Image'}
                                            alt={product.name}
                                            className="w-full h-48 object-cover"
                                            onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x300/E0E0E0/333333?text=No+Image'; }}
                                        />
                                        <div className="p-4">
                                            <h4 className="text-xl font-semibold mb-2 text-gray-900">{product.name}</h4>
                                            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                                            <div className="flex justify-between items-center mt-4">
                                                <span className="text-2xl font-bold text-blue-600">₹{product.price}</span>
                                                <button
                                                    onClick={() => navigate(`/product/${product.id}`)}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
                                                >
                                                    View Details
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* WhatsApp Floating Icon */}
            <a
                href="https://wa.me/9361054603"
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-lg hover:bg-green-600 transition-colors duration-300 z-50 transform hover:scale-110"
                aria-label="Chat on WhatsApp"
            >
                <FaWhatsapp size={30} />
            </a>
        </div>
    );
};

export default LandingPage;
