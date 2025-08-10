// src/Header.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaAngleDown, FaShoppingCart, FaSearch, FaUserCircle } from 'react-icons/fa';
import { useCart } from './CartContext';
import ryuuLogo from './logo.jpg';

const Header = () => {
    const [userRole, setUserRole] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const navigate = useNavigate();
    const { cartItems } = useCart();
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [profileImageUrl, setProfileImageUrl] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const categories = ['customized gifts', 'photoframes', 'mobiles', 'mobile cases and gadget'];

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        const storedProfileImageUrl = localStorage.getItem('profileImageUrl');

        if (token) {
            setUserRole(role);
            if (storedProfileImageUrl && storedProfileImageUrl !== 'null') {
                setProfileImageUrl(`http://localhost:5000${storedProfileImageUrl}`);
            } else {
                setProfileImageUrl(null);
            }
        } else {
            setUserRole(null);
            setProfileImageUrl(null);
        }

        const handleStorageChange = (e) => {
            if (e.key === 'profileImageUrl' || e.key === 'token') {
                const updatedToken = localStorage.getItem('token');
                const updatedProfileImageUrl = localStorage.getItem('profileImageUrl');
                if (updatedToken && updatedProfileImageUrl && updatedProfileImageUrl !== 'null') {
                    setProfileImageUrl(`http://localhost:5000${updatedProfileImageUrl}`);
                } else {
                    setProfileImageUrl(null);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('profileImageUrl');
        setUserRole(null);
        setProfileImageUrl(null);
        navigate('/');
    };

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
        setIsProfileDropdownOpen(false);
    };

    const handleCategoryClick = () => {
        setIsDropdownOpen(false);
    };

    const toggleProfileDropdown = () => {
        setIsProfileDropdownOpen(!isProfileDropdownOpen);
        setIsDropdownOpen(false);
    };

    const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
        } else {
            navigate('/shop');
        }
    };

    return (
        <header className="bg-white shadow-md sticky top-0 z-50">
            <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
                {/* Logo and Search Box */}
                <div className="flex items-center space-x-4">
                    <Link to="/" className="text-2xl font-bold text-gray-800 tracking-wide">
                        <img src={ryuuLogo} alt="Ryuu Hub Logo" className="h-10 w-auto rounded-full" />
                    </Link>
                    <form onSubmit={handleSearchSubmit} className="flex items-center">
                        <div className="relative">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search for products..."
                                className="w-64 px-4 py-2 pl-10 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                            />
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        </div>
                    </form>
                </div>

                {/* Nav Links */}
                <div className="hidden md:flex items-center space-x-6">
                    <Link to="/" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">Home</Link>
                    <div className="relative">
                        <button
                            onClick={toggleDropdown}
                            className="flex items-center text-gray-600 hover:text-blue-600 transition-colors duration-200 focus:outline-none"
                        >
                            <span>Shop</span>
                            <FaAngleDown className={`ml-1 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
                        </button>
                        {isDropdownOpen && (
                            <div className="absolute left-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                <div className="py-1">
                                    <Link
                                        to="/shop"
                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        onClick={handleCategoryClick}
                                    >
                                        All Products
                                    </Link>
                                    {categories.map((cat, index) => (
                                        <Link
                                            key={index}
                                            to={`/shop?category=${encodeURIComponent(cat)}`}
                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 capitalize"
                                            onClick={handleCategoryClick}
                                        >
                                            {cat}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <Link to="/about-us" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">About us</Link>
                    <Link to="/social-media" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">Social media</Link>
                    <Link to="/reviews" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">Reviews</Link> {/* Changed link to /reviews */}
                    {userRole === 'admin' && (
                        <Link to="/add-product" className="text-gray-600 hover:text-blue-600 font-bold transition-colors duration-200">Add Product</Link>
                    )}
                </div>

                {/* Cart and Login/Profile */}
                <div className="flex items-center space-x-4">
                    <Link to="/cart" className="relative p-2 text-gray-600 hover:text-blue-600">
                        <FaShoppingCart size={20} />
                        {cartItemCount > 0 && (
                            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full transform translate-x-1/2 -translate-y-1/2">
                                {cartItemCount}
                            </span>
                        )}
                    </Link>

                    {userRole ? (
                        <div className="relative">
                            <button onClick={toggleProfileDropdown} className="p-2 focus:outline-none">
                                {profileImageUrl ? (
                                    <img
                                        src={profileImageUrl}
                                        alt="User Profile"
                                        className="h-8 w-8 rounded-full object-cover border-2 border-gray-300 hover:border-blue-500 transition-colors"
                                    />
                                ) : (
                                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300 hover:border-blue-500 transition-colors">
                                        <FaUserCircle className="text-gray-600 text-xl" />
                                    </div>
                                )}
                            </button>
                            {isProfileDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                    <div className="py-1">
                                        <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsProfileDropdownOpen(false)}>
                                            My Profile
                                        </Link>
                                        <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="px-4 py-2 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors duration-200">Login</Link>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Header;
