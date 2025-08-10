// ViewProducts.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';

const ViewProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();

  // URL-இல் உள்ள category-ஐ எடுக்கவும்
  const category = searchParams.get('category');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let apiUrl = 'http://localhost:5000/api/products';
        
        // Category இருந்தால், அதை API URL-இல் சேர்க்கவும்
        if (category) {
          apiUrl = `http://localhost:5000/api/products?category=${category}`;
        }

        const res = await axios.get(apiUrl);
        setProducts(res.data);
        setLoading(false);
      } catch (err) {
        console.error('❌ Error fetching products:', err);
        setError('Error fetching products. Please try again later.');
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category]); // category மாறும்போது மீண்டும் fetch செய்ய வேண்டும்

  const getImageUrl = (image_url) => {
    return image_url ? `http://localhost:5000${image_url}` : 'https://placehold.co/400x300/f0f0f0/cccccc?text=Product+Image';
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-2xl font-semibold">Loading products...</div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-screen text-2xl font-semibold text-red-600">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h3 className="text-3xl font-bold mb-6 text-center capitalize">
        {category ? category : 'All Products'}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <Link to={`/products/${product.id}`} key={product.id} className="block group">
            <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
              <div className="aspect-w-16 aspect-h-9 overflow-hidden rounded-md mb-4">
                <img
                  src={getImageUrl(product.image_url)}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 truncate">{product.name}</h4>
              <p className="text-gray-600 mt-1">₹{parseFloat(product.price).toFixed(2)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ViewProducts;