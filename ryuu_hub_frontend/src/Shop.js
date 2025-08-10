// src/Shop.js (திருத்தப்பட்ட கோடு)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const role = localStorage.getItem('role');
        setUserRole(role);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError(null);
            
            const params = new URLSearchParams(location.search);
            const category = params.get('category');
            const searchQuery = params.get('search'); 
            
            try {
                let url = 'http://localhost:5000/api/products';
                const queryParams = [];

                if (category) {
                    queryParams.push(`category=${encodeURIComponent(category)}`);
                }
                if (searchQuery) {
                    queryParams.push(`search=${encodeURIComponent(searchQuery)}`);
                }

                if (queryParams.length > 0) {
                    url = `${url}?${queryParams.join('&')}`;
                }

                const res = await axios.get(url);
                setProducts(res.data);
            } catch (err) {
                console.error('Error fetching products:', err);
                setError('Error fetching products.');
            } finally {
                setLoading(false);
            }
        };
        
        fetchProducts();
    }, [location.search]);

    const handleDelete = async (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    alert('You must be logged in to delete a product.');
                    return;
                }

                await axios.delete(`http://localhost:5000/api/products/${productId}`, {
                    headers: {
                        'x-auth-token': token,
                    },
                });
                alert('Product deleted successfully!');
                setProducts(products.filter(product => product.id !== productId));
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Error deleting product. Permission denied or server error.');
            }
        }
    };

    const handleViewDetails = (productId) => {
        navigate(`/product/${productId}`);
    };

    const handleEdit = (productId) => {
        navigate(`/edit-product/${productId}`);
    };

    if (loading) return <div className="text-center mt-8">Loading products...</div>;
    if (error) return <div className="text-center mt-8 text-red-500">{error}</div>;

    return (
        <div className="container mx-auto p-8">
            <h2 className="text-3xl font-bold mb-6 text-center">Our Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                    <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                        <img 
                            src={product.image_url ? `http://localhost:5000${product.image_url}` : 'https://via.placeholder.com/400'} 
                            alt={product.name} 
                            className="w-full h-48 object-cover" 
                        />
                        <div className="p-4">
                            <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
                            <p className="text-gray-600 mb-4">{product.description}</p>
                            <div className="flex justify-between items-center mt-4">
                                <span className="text-2xl font-bold text-blue-600">₹{product.price}</span>
                                <button 
                                    onClick={() => handleViewDetails(product.id)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                >
                                    View Details
                                </button>
                            </div>
                            
                            {userRole === 'admin' && (
                                <div className="flex justify-end space-x-2 mt-2">
                                    <button
                                        onClick={() => handleEdit(product.id)}
                                        className="px-3 py-1 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Shop;