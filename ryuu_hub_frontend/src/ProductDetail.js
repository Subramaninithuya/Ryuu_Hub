import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import Reviews from './Reviews';
import { FaShoppingCart, FaWhatsapp } from 'react-icons/fa';
import { useCart } from './CartContext'; // Import the useCart hook

const ProductDetail = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedVariation, setSelectedVariation] = useState(null);
    const [mainImage, setMainImage] = useState(null);
    const { addToCart } = useCart(); // Get the addToCart function from the context

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/products/${id}`);
                const productData = res.data;
                setProduct(productData);
                if (productData.image_url) {
                    setMainImage(getImageUrl(productData.image_url));
                } else if (productData.variations && productData.variations.length > 0) {
                    setMainImage(getImageUrl(productData.variations[0].image_url));
                }
            } catch (err) {
                console.error("Failed to fetch product details:", err);
                setError('Error fetching product details');
            } finally {
                setLoading(false);
            }
        };
        
        if (id) {
            fetchProduct();
        }
    }, [id]);

    const getImageUrl = (image_url) => {
        return image_url ? `http://localhost:5000${image_url}` : 'https://placehold.co/600x600/f0f0f0/cccccc?text=Product+Image';
    };

    const handleVariationClick = (variation) => {
        setSelectedVariation(variation);
        if (variation.image_url) {
            setMainImage(getImageUrl(variation.image_url));
        }
    };

    const handleAddToCart = () => {
        if (product) {
            const productToAdd = {
                id: product.id,
                name: product.name,
                price: selectedVariation 
                    ? parseFloat(product.price) + parseFloat(selectedVariation.price_modifier)
                    : parseFloat(product.price),
                image_url: mainImage,
                selectedVariation: selectedVariation
            };
            addToCart(productToAdd);
            alert(`${product.name} has been added to your cart!`);
        }
    };

    const handleBuyNow = () => {
        alert("Buy Now clicked! Implement your checkout logic here.");
    };

    const handleWhatsAppOrder = () => {
        const whatsappText = `Hi, I would like to order the product: ${product.name}.` +
          (selectedVariation ? `\nSelected variation: ${selectedVariation.name} - ${selectedVariation.value}` : '') +
          `\nProduct ID: ${product.id}` +
          `\nTotal Price: ₹${finalPrice.toFixed(2)}`;
          
        const whatsappUrl = `https://wa.me/YOUR_WHATSAPP_NUMBER?text=${encodeURIComponent(whatsappText)}`;
        window.open(whatsappUrl, '_blank');
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen text-2xl font-semibold">Loading product details...</div>;
    }

    if (error) {
        return <div className="flex justify-center items-center h-screen text-2xl font-semibold text-red-600">{error}</div>;
    }
    
    if (!product) {
        return <div className="flex justify-center items-center h-screen text-2xl font-semibold">Product not found.</div>;
    }

    const finalPrice = selectedVariation 
        ? parseFloat(product.price) + parseFloat(selectedVariation.price_modifier)
        : parseFloat(product.price);

    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="flex flex-col md:flex-row gap-8 bg-white p-6 rounded-lg shadow-xl">
                {/* Image display section */}
                <div className="md:w-1/2 flex flex-col items-center">
                    <div className="mb-4 w-full max-w-md">
                        <img 
                            src={mainImage} 
                            alt={product.name} 
                            className="w-full h-auto object-cover rounded-lg shadow-md" 
                        />
                    </div>
                    {product.variations && product.variations.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-2 mt-4">
                            {product.image_url && (
                                <img
                                    src={getImageUrl(product.image_url)}
                                    alt={product.name}
                                    onClick={() => {
                                        setMainImage(getImageUrl(product.image_url));
                                        setSelectedVariation(null);
                                    }}
                                    className={`w-20 h-20 object-cover rounded-md border-2 ${!selectedVariation ? 'border-blue-500' : 'border-gray-300'} hover:border-blue-500 transition-all duration-200 cursor-pointer`}
                                />
                            )}
                            {product.variations.map((variation) => (
                                variation.image_url && (
                                    <img 
                                        key={variation.id}
                                        src={getImageUrl(variation.image_url)} 
                                        alt={variation.name} 
                                        onClick={() => handleVariationClick(variation)}
                                        className={`w-20 h-20 object-cover rounded-md border-2 ${selectedVariation && selectedVariation.id === variation.id ? 'border-blue-500' : 'border-gray-300'} hover:border-blue-500 transition-all duration-200 cursor-pointer`} 
                                    />
                                )
                            ))}
                        </div>
                    )}
                </div>

                {/* Product details and purchase section */}
                <div className="md:w-1/2 flex flex-col justify-start">
                    <h1 className="text-4xl font-extrabold mb-2 text-gray-900">{product.name}</h1>
                    
                    <div className="flex items-baseline mb-4">
                        <span className="text-2xl font-bold text-gray-800 mr-2">₹{finalPrice.toFixed(2)}</span>
                        {product.price < finalPrice && (
                            <span className="text-lg text-gray-500 line-through mr-2">₹{product.price}</span>
                        )}
                        <span className="bg-red-500 text-white text-sm font-semibold px-2 py-1 rounded-full">Sale</span>
                    </div>

                    <p className="text-gray-600 mb-6">{product.description}</p>
                    
                    {/* Section for selecting variations */}
                    {product.variations && product.variations.length > 0 && (
                        <div className="mb-6">
                            <p className="text-lg font-semibold text-gray-700 mb-2">Variations:</p>
                            <div className="flex flex-wrap gap-2">
                                {product.variations.map((variation) => (
                                    <button
                                        key={variation.id}
                                        onClick={() => handleVariationClick(variation)}
                                        className={`px-4 py-2 rounded-full border-2 transition-all duration-200 ${
                                            selectedVariation && selectedVariation.id === variation.id 
                                                ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' 
                                                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        {variation.value}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <div className="flex flex-col gap-4 mt-4">
                        {/* Add to Cart button */}
                        <button
                          onClick={handleAddToCart}
                          className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md font-bold hover:bg-blue-700 transition-colors duration-200 shadow-lg"
                        >
                          <FaShoppingCart className="mr-2" /> Add to Cart
                        </button>
                        {/* Buy Now button */}
                        <button
                          onClick={handleBuyNow}
                          className="flex items-center justify-center px-4 py-2 bg-black text-white rounded-md font-bold hover:bg-gray-800 transition-colors duration-200 shadow-lg"
                        >
                          Buy Now
                        </button>
                        {/* WhatsApp Order button */}
                        <button
                          onClick={handleWhatsAppOrder}
                          className="flex items-center justify-center px-4 py-2 bg-green-500 text-white rounded-md font-bold hover:bg-green-600 transition-colors duration-200 shadow-lg"
                        >
                          <FaWhatsapp className="mr-2" /> Order on WhatsApp
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Reviews component added here */}
            <Reviews productId={id} />
        </div>
    );
};

export default ProductDetail;
