// ProductDetail.js (Corrected)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const ProductDetail = () => {
  // useParams() hook to get the 'id' from the URL
  const { id } = useParams();
  
  // State variables for product data, loading status, and errors
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Function to fetch product data from the backend
    const fetchProduct = async () => {
      try {
        // Log the API call for debugging purposes
        console.log(`Fetching product with ID: ${id}`);
        
        // Fetch data from the new backend endpoint
        const res = await axios.get(`http://localhost:5000/api/products/${id}`);
        
        // Set the fetched product data in the state
        setProduct(res.data);
      } catch (err) {
        // Log the full error object for detailed debugging
        console.error("Failed to fetch product details:", err);
        setError('Error fetching product details');
      } finally {
        // Set loading to false regardless of success or failure
        setLoading(false);
      }
    };
    
    // Only fetch data if an ID exists
    if (id) {
      fetchProduct();
    }
  }, [id]); // Dependency array ensures useEffect runs only when the ID changes

  // Helper function to create the full image URL
  const getImageUrl = (image_url) => {
    return image_url ? `http://localhost:5000${image_url}` : 'https://via.placeholder.com/400';
  };

  // Render different content based on state
  if (loading) {
    return <div className="text-center mt-8 text-xl font-semibold">Loading product details...</div>;
  }

  if (error) {
    return <div className="text-center mt-8 text-xl font-semibold text-red-500">{error}</div>;
  }
  
  if (!product) {
    return <div className="text-center mt-8 text-xl font-semibold">Product not found.</div>;
  }

  // Main component rendering the product details
  return (
    <div className="container mx-auto p-8">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">{product.name}</h2>
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-1/2">
          <img 
            src={getImageUrl(product.image_url)} 
            alt={product.name} 
            className="w-full h-auto object-cover rounded-lg shadow-md" 
          />
        </div>
        <div className="md:w-1/2">
          <p className="text-gray-700 text-lg mb-4">{product.description}</p>
          <div className="text-4xl font-bold text-blue-600 mb-6">₹{product.price}</div>

          {/* Display Variations section */}
          {product.variations && product.variations.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Variations</h3>
              <div className="grid grid-cols-2 gap-4">
                {product.variations.map((variation) => (
                  <div key={variation.id} className="bg-gray-100 p-4 rounded-md shadow-sm flex items-center gap-4">
                    {variation.image_url && (
                      <img 
                        src={getImageUrl(variation.image_url)} 
                        alt={variation.name} 
                        className="w-16 h-16 object-cover rounded-full" 
                      />
                    )}
                    <div>
                      <p className="font-semibold">{variation.name}: {variation.value}</p>
                      <p className="text-gray-600">Price Modifier: +₹{variation.price_modifier}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button className="mt-8 px-6 py-3 bg-blue-600 text-white rounded-md font-bold hover:bg-blue-700">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
