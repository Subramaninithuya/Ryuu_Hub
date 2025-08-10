// addproduct.js (திருத்தப்பட்ட கோடு)
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddProduct = () => {
  const [product, setProduct] = useState({
    name: '',
    description: '',
    category: 'customized gifts',
    price: '',
    variations: [],
  });
  const [productImage, setProductImage] = useState(null);
  const [newVariation, setNewVariation] = useState({
    name: '',
    value: '',
    price_modifier: 0,
    file: null
  });

  const navigate = useNavigate();
  const categories = ['customized gifts', 'photoframes', 'mobiles', 'mobile cases and gadget'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleProductImageChange = (e) => {
    setProductImage(e.target.files[0]);
  };

  const handleVariationChange = (e) => {
    const { name, value } = e.target;
    setNewVariation({ ...newVariation, [name]: value });
  };
  
  const handleVariationFileChange = (e) => {
    setNewVariation({ ...newVariation, file: e.target.files[0] });
  };

  const addVariation = () => {
    if (newVariation.name && newVariation.value) {
      setProduct({
        ...product,
        variations: [...product.variations, newVariation],
      });
      setNewVariation({ name: '', value: '', price_modifier: 0, file: null });
    }
  };
  
  const removeVariation = (indexToRemove) => {
    setProduct({
      ...product,
      variations: product.variations.filter((_, index) => index !== indexToRemove)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('description', product.description);
    formData.append('category', product.category);
    formData.append('price', product.price);

    if (productImage) {
      formData.append('productImage', productImage);
    }
    
    const variationsWithoutFiles = product.variations.map(({ file, ...rest }) => rest);
    formData.append('variations', JSON.stringify(variationsWithoutFiles));

    product.variations.forEach((variation) => {
      if (variation.file) {
        formData.append('variationImages', variation.file);
      }
    });

    try {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');

      if (!token || role !== 'admin') {
        alert('You must be logged in as an admin to add products.');
        return navigate('/login'); // அல்லது உங்கள் login பக்கத்தின் path
      }
      
      await axios.post('http://localhost:5000/api/products', formData, {
        headers: {
          'x-auth-token': token,
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('Product added successfully! 🎉');
      navigate('/shop');
    } catch (error) {
      console.error(error);
      const errorMessage = error.response?.data?.message || 'Error adding product. Please check your permissions.';
      alert(errorMessage);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h2 className="text-3xl font-bold mb-6">Add New Product</h2>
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
          <input type="file" name="productImage" onChange={handleProductImageChange} className="w-full mt-1 p-2 border rounded-md" />
        </div>
        
        <div className="mb-6 border-t pt-4">
          <h3 className="text-xl font-semibold mb-2">Variations</h3>
          <div className="flex flex-col space-y-2 mb-4 p-4 border rounded-md">
            <div className="flex space-x-4">
              <input type="text" name="name" value={newVariation.name} onChange={handleVariationChange} placeholder="Variation Name (e.g., Color)" className="flex-1 p-2 border rounded-md" />
              <input type="text" name="value" value={newVariation.value} onChange={handleVariationChange} placeholder="Value (e.g., Red)" className="flex-1 p-2 border rounded-md" />
            </div>
            <div className="flex space-x-4 items-center">
              <input type="number" name="price_modifier" value={newVariation.price_modifier} onChange={handleVariationChange} placeholder="Price Modifier" className="w-1/4 p-2 border rounded-md" />
              <input type="file" name="variationImage" onChange={handleVariationFileChange} className="flex-1 p-2 border rounded-md" />
              <button type="button" onClick={addVariation} className="px-4 py-2 bg-green-500 text-white rounded-md">Add</button>
            </div>
          </div>
          
          <div>
            {product.variations.map((v, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-100 rounded-md p-2 mb-2">
                <span className="text-sm font-semibold text-gray-700">
                  {v.name}: {v.value} (+{v.price_modifier})
                </span>
                <button type="button" onClick={() => removeVariation(index)} className="text-red-500 hover:text-red-700">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-md font-bold hover:bg-blue-700">
          Add Product
        </button>
      </form>
    </div>
  );
};

export default AddProduct;