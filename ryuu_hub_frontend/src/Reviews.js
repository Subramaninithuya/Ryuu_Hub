import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaStar } from 'react-icons/fa';
import { useLocation } from 'react-router-dom'; // useLocation hook-ஐ இறக்குமதி செய்யவும்

const Reviews = () => {
    const location = useLocation();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Review form states
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewText, setReviewText] = useState('');
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [reviewImage, setReviewImage] = useState(null);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [formMessage, setFormMessage] = useState(null);

    // Get productId from URL query parameters
    const queryParams = new URLSearchParams(location.search);
    const productId = queryParams.get('productId'); // Check for productId in URL

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                let res;
                if (productId) {
                    // Fetch reviews for a specific product
                    res = await axios.get(`http://localhost:5000/api/products/${productId}/reviews`);
                } else {
                    // Fetch all reviews
                    res = await axios.get(`http://localhost:5000/api/reviews`); // New endpoint for all reviews
                }
                setReviews(res.data);
            } catch (err) {
                console.error("Failed to fetch reviews:", err);
                setError('Error fetching reviews');
            } finally {
                setLoading(false);
            }
        };
        fetchReviews();
    }, [productId, location.search]); // productId அல்லது URL query parameters மாறும்போது fetch செய்யவும்

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setFormMessage(null);
        if (!productId) {
            setFormMessage({ type: 'error', text: 'Reviews can only be submitted for specific products.' });
            return;
        }

        try {
            const formData = new FormData();
            formData.append('userName', userName);
            formData.append('userEmail', userEmail);
            formData.append('rating', rating);
            formData.append('reviewTitle', reviewTitle);
            formData.append('reviewText', reviewText);
            if (reviewImage) {
                formData.append('reviewImage', reviewImage);
            }

            await axios.post(`http://localhost:5000/api/products/${productId}/reviews`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setFormMessage({ type: 'success', text: 'Your review has been submitted successfully!' });
            // Clear the form
            setRating(0);
            setReviewTitle('');
            setReviewText('');
            setUserName('');
            setUserEmail('');
            setReviewImage(null);
            setIsFormVisible(false);
            // Re-fetch reviews to update the list
            const res = await axios.get(`http://localhost:5000/api/products/${productId}/reviews`);
            setReviews(res.data);
        } catch (err) {
            console.error("Failed to submit review:", err);
            setFormMessage({ type: 'error', text: 'An error occurred while submitting your review.' });
        }
    };

    if (loading) {
        return <div className="text-center my-4">Loading reviews...</div>;
    }

    const averageRating = reviews.length > 0 ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) : '5.0';
    const totalReviews = reviews.length;

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-4xl font-bold mb-8 text-center text-gray-900">
                {productId ? "Product Reviews" : "All Customer Reviews"}
            </h1>
            
            {/* Reviews Summary Section */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 p-6 bg-gray-100 rounded-lg shadow-inner">
                <div className="text-center md:text-left mb-4 md:mb-0">
                    <p className="text-5xl font-bold text-gray-800">{averageRating} / 5</p>
                    <div className="flex justify-center md:justify-start text-yellow-400 mt-2">
                        {[...Array(5)].map((_, i) => (
                            <FaStar key={i} className="w-8 h-8" />
                        ))}
                    </div>
                    <p className="text-gray-600 mt-1">Based on {totalReviews} reviews</p>
                </div>
                {productId && ( // Only show "Write a Review" button if viewing a specific product's reviews
                    <button 
                        onClick={() => setIsFormVisible(!isFormVisible)} 
                        className="px-6 py-3 bg-teal-500 text-white font-bold rounded-md hover:bg-teal-600 transition-colors duration-200"
                    >
                        Write a Review
                    </button>
                )}
            </div>

            {/* Review Form Section (only visible for specific product reviews) */}
            {isFormVisible && productId && (
                <form onSubmit={handleSubmitReview} className="bg-white p-6 rounded-lg shadow-lg mb-8">
                    <h3 className="text-2xl font-bold mb-4">Write a Review</h3>
                    {formMessage && (
                        <div className={`p-4 rounded-md mb-4 ${formMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {formMessage.text}
                        </div>
                    )}
                    
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">Rating</label>
                        <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => {
                                const ratingValue = i + 1;
                                return (
                                    <FaStar
                                        key={i}
                                        className={`cursor-pointer transition-colors duration-200 ${
                                            (ratingValue <= hoverRating || ratingValue <= rating) ? 'text-yellow-400' : 'text-gray-300'
                                        }`}
                                        size={30}
                                        onClick={() => setRating(ratingValue)}
                                        onMouseEnter={() => setHoverRating(ratingValue)}
                                        onMouseLeave={() => setHoverRating(0)}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2" htmlFor="reviewTitle">Review Title</label>
                        <input
                            type="text"
                            id="reviewTitle"
                            value={reviewTitle}
                            onChange={(e) => setReviewTitle(e.target.value)}
                            placeholder="Give your review a title"
                            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2" htmlFor="reviewText">Review</label>
                        <textarea
                            id="reviewText"
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Write your comments here"
                            rows="4"
                            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        ></textarea>
                    </div>
                    
                    {/* New file upload input for review image */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2" htmlFor="reviewImage">Add an image (optional)</label>
                        <input
                            type="file"
                            id="reviewImage"
                            accept="image/*"
                            onChange={(e) => setReviewImage(e.target.files[0])}
                            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2" htmlFor="userName">Name (Public)</label>
                        <input
                            type="text"
                            id="userName"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            placeholder="Enter your name (e.g., John Smith)"
                            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 font-semibold mb-2" htmlFor="userEmail">Email (Private)</label>
                        <input
                            type="email"
                            id="userEmail"
                            value={userEmail}
                            onChange={(e) => setUserEmail(e.target.value)}
                            placeholder="Enter your email (private)"
                            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={() => setIsFormVisible(false)}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-3 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 transition-colors duration-200"
                        >
                            Submit Review
                        </button>
                    </div>
                </form>
            )}

            {/* Reviews List Section */}
            <div className="space-y-8">
                {reviews.length > 0 ? (
                    reviews.map((review) => (
                        <div key={review.id} className="bg-white p-6 rounded-lg shadow-lg">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center">
                                    <div className="flex text-yellow-400">
                                        {[...Array(review.rating)].map((_, i) => (
                                            <FaStar key={i} className="w-5 h-5" />
                                        ))}
                                        {[...Array(5 - review.rating)].map((_, i) => (
                                            <FaStar key={i} className="w-5 h-5 text-gray-300" />
                                        ))}
                                    </div>
                                    <span className="ml-4 text-sm font-semibold text-gray-800">{review.review_title}</span>
                                </div>
                                <p className="text-sm text-gray-500">{new Date(review.created_at).toLocaleDateString()}</p>
                            </div>
                            {/* Display product name only if showing all reviews */}
                            {!productId && review.product_name && (
                                <p className="text-md text-gray-700 mb-2">
                                    <span className="font-semibold">Product:</span> {review.product_name}
                                </p>
                            )}
                            <p className="font-bold text-gray-900">{review.user_name}</p>
                            <p className="mt-2 text-gray-700">{review.review_text}</p>
                            {review.review_image_url && (
                                <div className="mt-4">
                                    <img 
                                        src={`http://localhost:5000${review.review_image_url}`} 
                                        alt="Review" 
                                        className="w-32 h-32 object-cover rounded-md shadow-md"
                                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/150x150/cccccc/333333?text=No+Image'; }}
                                    />
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <p className="text-center text-gray-500">
                        {productId ? "No reviews yet for this product. Be the first to write one!" : "No reviews found."}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Reviews;
