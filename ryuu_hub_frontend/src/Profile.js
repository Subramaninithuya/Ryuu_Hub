// src/Profile.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // Ensure jwt-decode is installed: npm install jwt-decode
import { FaUserCircle, FaCamera, FaSave, FaEdit, FaTimes, FaArrowRight, FaArrowLeft } from 'react-icons/fa'; // Added icons for better UX

// Helper function to format date to YYYY-MM-DD
const formatDateToYYYYMMDD = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        console.warn("Invalid date string provided to formatDateToYYYYMMDD:", dateString);
        return '';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const Profile = () => {
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        phone_number: '',
        date_of_birth: '',
        gender: '',
        profile_image_url: '', // This stores the path from the server
    });
    const [profileImageFile, setProfileImageFile] = useState(null); // Stores the new file object
    const [previewImageUrl, setPreviewImageUrl] = useState(null); // Stores URL for image preview
    const [step, setStep] = useState(1); // For multi-step form
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' }); // For success/error messages

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchProfile(token);
    }, [navigate]);

    const fetchProfile = async (token) => {
        try {
            const res = await axios.get('http://localhost:5000/api/users/profile', {
                headers: { 'x-auth-token': token },
            });
            setProfileData({
                ...res.data,
                date_of_birth: res.data.date_of_birth ? formatDateToYYYYMMDD(res.data.date_of_birth) : '',
            });
            // Set the preview image URL from the fetched data
            if (res.data.profile_image_url) {
                setPreviewImageUrl(`http://localhost:5000${res.data.profile_image_url}`);
            } else {
                setPreviewImageUrl(null); // No image stored
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching profile:', error);
            setMessage({ type: 'error', text: 'Failed to fetch profile data. Please log in again.' });
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('profileImageUrl'); // Clear profile image on fetch error
            navigate('/login');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfileData({ ...profileData, [name]: value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImageFile(file);
            setPreviewImageUrl(URL.createObjectURL(file)); // Create a URL for immediate preview
        }
    };

    const handleNextStep = () => {
        setStep(step + 1);
    };

    const handlePrevStep = () => {
        setStep(step - 1);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' }); // Clear previous messages
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('name', profileData.name);
            formData.append('email', profileData.email);
            formData.append('address_line1', profileData.address_line1);
            formData.append('address_line2', profileData.address_line2);
            formData.append('city', profileData.city);
            formData.append('state', profileData.state);
            formData.append('postal_code', profileData.postal_code);
            formData.append('phone_number', profileData.phone_number);
            formData.append('date_of_birth', profileData.date_of_birth);
            formData.append('gender', profileData.gender);
            // Pass the existing server path if no new file is selected
            formData.append('existingProfileImageUrl', profileData.profile_image_url);

            if (profileImageFile) {
                formData.append('profileImage', profileImageFile);
            }

            const res = await axios.put('http://localhost:5000/api/users/profile', formData, {
                headers: {
                    'x-auth-token': token,
                    'Content-Type': 'multipart/form-data',
                },
            });

            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            setIsEditing(false);
            setStep(1); // Reset to first step after saving

            // Update the profile image URL in local storage
            // This is crucial for the header to update dynamically
            localStorage.setItem('profileImageUrl', res.data.profileImageUrl);
            // Trigger a custom event to notify Header.js about the change
            window.dispatchEvent(new Event('storage'));
            fetchProfile(token); // Re-fetch to ensure all data is consistent and current

        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center min-h-screen"><div className="loader ease-linear rounded-full border-8 border-t-8 border-gray-200 h-32 w-32"></div></div>;
    }

    const renderStepContent = () => {
        switch (step) {
            case 1:
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="md:col-span-2 flex flex-col items-center mb-4">
                            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-blue-400 shadow-lg">
                                {previewImageUrl ? (
                                    <img
                                        src={previewImageUrl}
                                        alt="Profile Preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/150x150/cccccc/333333?text=Profile'; }}
                                    />
                                ) : (
                                    <FaUserCircle className="w-full h-full text-gray-400 bg-gray-100" />
                                )}
                                {isEditing && (
                                    <label htmlFor="profileImage" className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full cursor-pointer hover:bg-blue-600 transition-colors duration-200">
                                        <FaCamera className="text-white text-lg" />
                                        <input
                                            id="profileImage"
                                            type="file"
                                            name="profileImage"
                                            onChange={handleImageChange}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                    </label>
                                )}
                            </div>
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                            <input type="text" name="name" value={profileData.name} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} required />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                            <input type="email" name="email" value={profileData.email} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 bg-gray-100 cursor-not-allowed" readOnly />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                            <input type="text" name="phone_number" value={profileData.phone_number} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} required />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Date of Birth</label>
                            <input type="date" name="date_of_birth" value={profileData.date_of_birth} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Gender</label>
                            <select name="gender" value={profileData.gender} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" disabled={!isEditing}>
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Address Line 1</label>
                            <input type="text" name="address_line1" value={profileData.address_line1} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} required />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Address Line 2 (Optional)</label>
                            <input type="text" name="address_line2" value={profileData.address_line2} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                            <input type="text" name="city" value={profileData.city} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} required />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">State</label>
                            <input type="text" name="state" value={profileData.state} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} required />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Postal Code</label>
                            <input type="text" name="postal_code" value={profileData.postal_code} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" readOnly={!isEditing} required />
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 bg-gray-50 min-h-screen flex items-center justify-center">
            <div className="bg-white p-8 rounded-xl shadow-2xl max-w-3xl w-full border border-gray-200">
                <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-8">My Profile</h1>

                {message.text && (
                    <div className={`p-4 mb-6 rounded-lg text-center ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleUpdate}>
                    {renderStepContent()}

                    <div className="flex justify-between items-center mt-8">
                        {isEditing && step > 1 && (
                            <button
                                type="button"
                                onClick={handlePrevStep}
                                className="flex items-center px-6 py-3 bg-gray-500 text-white rounded-full font-semibold hover:bg-gray-600 transition-all duration-300 shadow-md transform hover:scale-105"
                            >
                                <FaArrowLeft className="mr-2" /> Previous
                            </button>
                        )}

                        {isEditing && step < 2 && (
                            <button
                                type="button"
                                onClick={handleNextStep}
                                className="flex items-center ml-auto px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-all duration-300 shadow-md transform hover:scale-105"
                            >
                                Next <FaArrowRight className="ml-2" />
                            </button>
                        )}

                        {isEditing && step === 2 && (
                            <button
                                type="submit"
                                className="flex items-center ml-auto px-6 py-3 bg-green-600 text-white rounded-full font-semibold hover:bg-green-700 transition-all duration-300 shadow-md transform hover:scale-105"
                            >
                                <FaSave className="mr-2" /> Save Changes
                            </button>
                        )}

                        {!isEditing && (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="w-full px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-all duration-300 shadow-md transform hover:scale-105"
                            >
                                <FaEdit className="inline-block mr-2" /> Edit Profile
                            </button>
                        )}

                        {isEditing && (
                            <button
                                type="button"
                                onClick={() => { setIsEditing(false); setStep(1); setProfileImageFile(null); fetchProfile(localStorage.getItem('token')); }}
                                className="flex items-center ml-4 px-6 py-3 bg-red-500 text-white rounded-full font-semibold hover:bg-red-600 transition-all duration-300 shadow-md transform hover:scale-105"
                            >
                                <FaTimes className="mr-2" /> Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Profile;
