// src/components/EditProduct.js (New Component)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const EditProduct = () => {
    const { id } = useParams(); // Get product ID from URL
    const navigate = useNavigate();

    const [product, setProduct] = useState({
        name: '',
        description: '',
        category: '',
        price: '',
        variations: [],
    });
    const [productImage, setProductImage] = useState(null);
    const [existingImageUrl, setExistingImageUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const categories = ['customized gifts', 'photoframes', 'mobiles', 'mobile cases and gadget'];

    // Fetch product data on component load
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/products/${id}`);
                const fetchedProduct = res.data;
                setProduct({
                    name: fetchedProduct.name,
                    description: fetchedProduct.description,
                    category: fetchedProduct.category,
                    price: fetchedProduct.price,
                    variations: fetchedProduct.variations,
                });
                setExistingImageUrl(fetchedProduct.image_url);
            } catch (err) {
                setError('Error fetching product data.');
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProduct({ ...product, [name]: value });
    };

    const handleProductImageChange = (e) => {
        setProductImage(e.target.files[0]);
    };
    
    const handleVariationChange = (e, index, field) => {
        const newVariations = [...product.variations];
        newVariations[index][field] = e.target.value;
        setProduct({ ...product, variations: newVariations });
    };

    const handleVariationFileChange = (e, index) => {
        const newVariations = [...product.variations];
        newVariations[index].file = e.target.files[0];
        setProduct({ ...product, variations: newVariations });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('name', product.name);
        formData.append('description', product.description);
        formData.append('category', product.category);
        formData.append('price', product.price);
        formData.append('existingProductImage', existingImageUrl);

        if (productImage) {
            formData.append('productImage', productImage);
        }
        
        const variationsToUpdate = product.variations.map((v) => {
            const { file, ...rest } = v;
            return rest;
        });
        formData.append('variations', JSON.stringify(variationsToUpdate));
        
        product.variations.forEach((variation) => {
            if (variation.file) {
                formData.append('variationImages', variation.file);
            }
        });

        try {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('role');

            if (!token || role !== 'admin') {
                alert('You must be logged in as an admin to edit products.');
                return navigate('/login');
            }
            
            await axios.put(`http://localhost:5000/api/products/${id}`, formData, {
                headers: {
                    'x-auth-token': token,
                    'Content-Type': 'multipart/form-data',
                },
            });
            alert('Product updated successfully! 🎉');
            navigate('/shop');
        } catch (error) {
            console.error(error);
            const errorMessage = error.response?.data?.message || 'Error updating product.';
            alert(errorMessage);
        }
    };

    if (loading) {
        return <div className="text-center mt-8">Loading product data...</div>;
    }

    if (error) {
        return <div className="text-center mt-8 text-red-500">{error}</div>;
    }

    return (
        <div className="container mx-auto p-8">
            <h2 className="text-3xl font-bold mb-6">Edit Product</h2>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
                <div className="mb-4">
                    <label className="block text-gray-700">Product Name</label>
                    <input type="text" name="name" value={product.name} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required />
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">Description</label>
                    <textarea name="description" value={product.description} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required></textarea>
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">Category</label>
                    <select name="category" value={product.category} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md">
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">Price</label>
                    <input type="number" name="price" value={product.price} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required />
                </div>
                
                <div className="mb-4">
                    <label className="block text-gray-700">Product Main Image</label>
                    {existingImageUrl && (
                        <div className="mb-2">
                            <p>Current Image:</p>
                            <img src={`http://localhost:5000${existingImageUrl}`} alt="Current Product" className="w-32 h-32 object-cover" />
                        </div>
                    )}
                    <input type="file" name="productImage" onChange={handleProductImageChange} className="w-full mt-1 p-2 border rounded-md" />
                </div>
                
                <div className="mb-6 border-t pt-4">
                    <h3 className="text-xl font-semibold mb-2">Variations</h3>
                    {product.variations.map((v, index) => (
                        <div key={v.id || index} className="flex flex-col space-y-2 mb-4 p-4 border rounded-md">
                            <div className="flex space-x-4">
                                <input type="text" name="name" value={v.name} onChange={(e) => handleVariationChange(e, index, 'name')} placeholder="Variation Name" className="flex-1 p-2 border rounded-md" />
                                <input type="text" name="value" value={v.value} onChange={(e) => handleVariationChange(e, index, 'value')} placeholder="Value" className="flex-1 p-2 border rounded-md" />
                            </div>
                            <div className="flex space-x-4 items-center">
                                <input type="number" name="price_modifier" value={v.price_modifier} onChange={(e) => handleVariationChange(e, index, 'price_modifier')} placeholder="Price Modifier" className="w-1/4 p-2 border rounded-md" />
                                {v.image_url && (
                                    <img src={`http://localhost:5000${v.image_url}`} alt="Current Variation" className="w-16 h-16 object-cover" />
                                )}
                                <input type="file" name="variationImage" onChange={(e) => handleVariationFileChange(e, index)} className="flex-1 p-2 border rounded-md" />
                            </div>
                        </div>
                    ))}
                </div>

                <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-md font-bold hover:bg-green-700">
                    Update Product
                </button>
            </form>
        </div>
    );
};

export default EditProduct;