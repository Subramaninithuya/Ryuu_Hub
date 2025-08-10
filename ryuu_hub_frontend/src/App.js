import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './CartContext';
import LandingPage from './LandingPage';
import Register from './Register';
import Login from './Login';
import Shop from './Shop';
import AddProduct from './AddProduct';
import ProductDetail from './ProductDetail';
import Header from './Header';
import EditProduct from './EditProduct';
import Cart from './Cart';
import Checkout from './Checkout';
import Profile from './Profile';
import Reviews from './Reviews'; // Reviews component-ஐ இங்கே இறக்குமதி செய்துள்ளோம்

function App() {
  return (
    <Router>
      <CartProvider>
        <Header />
        <main className="flex-grow"> {/* main tag-ஐ flex-grow ஆக அமைத்துள்ளோம் */}
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/edit-product/:id" element={<EditProduct />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/reviews" element={<Reviews />} /> {/* Reviews component-க்கான route */}
          </Routes>
        </main>
        {/* நீங்கள் ஒரு Footer Component-ஐப் பயன்படுத்துகிறீர்கள் என்றால், அதை இங்கே சேர்க்கலாம் */}
        {/* <Footer /> */}
      </CartProvider>
    </Router>
  );
}

export default App;
