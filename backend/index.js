// index.js (முழுமையான மற்றும் திருத்தப்பட்ட கோடு)

const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(cors());

// This line is crucial for serving static files
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}
app.use('/uploads', express.static(uploadDir));

// Create a sub-folder for profile images if it doesn't exist
const profileUploadDir = path.join(uploadDir, 'profiles');
if (!fs.existsSync(profileUploadDir)) {
    fs.mkdirSync(profileUploadDir);
}

// Profile image upload storage configuration
const profileImageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, profileUploadDir); // Store profile images in uploads/profiles/
    },
    filename: (req, file, cb) => {
        // Generate a unique filename using user ID and timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        cb(null, `profile-${req.user.id}-${uniqueSuffix}${fileExtension}`);
    },
});

// Multer instance for profile image uploads
const profileImageUpload = multer({ storage: profileImageStorage });

// General product/review image upload storage (if different from profile)
const generalStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Store other uploads in the main uploads folder
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});

const upload = multer({ storage: generalStorage });


const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '11492081KN',
    database: 'ryuu_trends_db',
};

const jwtSecret = 'your_jwt_secret'; // Make sure this is a strong secret in production

// Auth middleware to check for a valid token
const authMiddleware = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }
    try {
        const decoded = jwt.verify(token, jwtSecret);
        req.user = decoded.user; // Attach user information to the request
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Admin middleware to check for admin role
const adminMiddleware = async (req, res, next) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const [userRows] = await db.query('SELECT role FROM users WHERE id = ?', [req.user.id]);
        await db.end();
        if (userRows.length === 0 || userRows[0].role !== 'admin') {
            return res.status(403).json({ message: 'Permission denied: Not an admin' });
        }
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during admin check' });
    }
};

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const db = await mysql.createConnection(dbConfig);
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length > 0) {
            await db.end();
            return res.status(400).json({ message: 'User already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // Insert new user with default role 'user' and null profile_image_url
        await db.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, 'user']);
        await db.end();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const db = await mysql.createConnection(dbConfig);
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            await db.end();
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            await db.end();
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const payload = {
            user: {
                id: user.id,
                role: user.role,
            },
        };
        jwt.sign(
            payload,
            jwtSecret,
            { expiresIn: '1h' }, // Token expires in 1 hour
            (err, token) => {
                db.end();
                if (err) throw err;
                // Return profile_image_url along with token and role
                res.json({ token, role: user.role, profileImageUrl: user.profile_image_url });
            }
        );
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// --- USER PROFILE ROUTES ---
// Get user profile
app.get('/api/users/profile', authMiddleware, async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        // Select all relevant profile fields including the new ones
        const [rows] = await db.query('SELECT id, name, email, address_line1, address_line2, city, state, postal_code, phone_number, profile_image_url, date_of_birth, gender FROM users WHERE id = ?', [req.user.id]);
        await db.end();
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user profile and handle profile image upload
app.put('/api/users/profile', authMiddleware, profileImageUpload.single('profileImage'), async (req, res) => {
    // Destructure all expected fields from req.body, including new ones
    const { name, address_line1, address_line2, city, state, postal_code, phone_number, date_of_birth, gender, existingProfileImageUrl } = req.body;

    let profileImageUrl = existingProfileImageUrl; // Default to existing URL

    // If a new file was uploaded, update the profileImageUrl
    if (req.file) {
        profileImageUrl = `/uploads/profiles/${req.file.filename}`;
    }

    // Handle empty date_of_birth and gender gracefully for MySQL
    // If date_of_birth is an empty string, convert it to null for the database
    const dobValue = date_of_birth === '' ? null : date_of_birth;
    // If gender is an empty string, convert it to null for the database
    const genderValue = gender === '' ? null : gender;

    try {
        const db = await mysql.createConnection(dbConfig);
        await db.query(
            'UPDATE users SET name = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, postal_code = ?, phone_number = ?, profile_image_url = ?, date_of_birth = ?, gender = ? WHERE id = ?',
            [name, address_line1, address_line2, city, state, postal_code, phone_number, profileImageUrl, dobValue, genderValue, req.user.id] // Use dobValue and genderValue
        );
        await db.end();
        res.json({ message: 'Profile updated successfully', profileImageUrl }); // Return the updated URL
    } catch (error) {
        console.error("Error during profile update:", error); // More specific logging
        res.status(500).json({ message: 'Server error' });
    }
});

// --- ORDER ROUTES ---
app.post('/api/orders', authMiddleware, async (req, res) => {
    const { shippingDetails, cartItems, totalAmount, paymentMethod } = req.body;
    const userId = req.user.id;

    if (!shippingDetails || !cartItems || cartItems.length === 0 || !totalAmount || !paymentMethod) {
        return res.status(400).json({ message: 'All order details are required' });
    }

    try {
        const db = await mysql.createConnection(dbConfig);
        await db.beginTransaction(); // Start a transaction

        // Insert the new order
        const [orderResult] = await db.query(
            `INSERT INTO orders (user_id, total_amount, shipping_address_line1, shipping_address_line2, shipping_city, shipping_state, shipping_postal_code, shipping_phone_number, payment_method, payment_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, totalAmount, shippingDetails.address_line1, shippingDetails.address_line2, shippingDetails.city, shippingDetails.state, shippingDetails.postal_code, shippingDetails.phone_number, paymentMethod, 'paid'] // Assuming payment is successful
        );
        const orderId = orderResult.insertId;

        // Prepare order items for insertion
        const orderItemsValues = cartItems.map(item => [
            orderId,
            item.id,
            item.name,
            item.variationName,
            item.variationValue,
            item.quantity,
            item.price
        ]);

        if (orderItemsValues.length > 0) {
            await db.query(
                `INSERT INTO order_items (order_id, product_id, product_name, variation_name, variation_value, quantity, price) VALUES ?`,
                [orderItemsValues]
            );
        }

        await db.commit(); // Commit the transaction
        await db.end();

        res.status(201).json({ message: 'Order placed successfully', orderId });
    } catch (error) {
        await db.rollback(); // Rollback on error
        console.error(error);
        res.status(500).json({ message: 'Server error while placing order' });
    }
});

// --- PRODUCT ROUTES ---
// Add Product (Admin Only)
app.post('/api/products', authMiddleware, adminMiddleware, upload.fields([
    { name: 'productImage', maxCount: 1 },
    { name: 'variationImages', maxCount: 10 }
]), async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const { name, description, category, price, variations } = req.body;

        const productImagePath = req.files && req.files.productImage && req.files.productImage.length > 0
            ? `/uploads/${req.files.productImage[0].filename}`
            : null;

        const [productResult] = await db.query(
            'INSERT INTO products (name, description, category, price, image_url) VALUES (?, ?, ?, ?, ?)',
            [name, description, category.toLowerCase(), price, productImagePath]
        );

        const productId = productResult.insertId;
        const parsedVariations = JSON.parse(variations);
        const variationFiles = req.files['variationImages'] || [];

        if (parsedVariations && parsedVariations.length > 0) {
            const variationValues = parsedVariations.map((v, index) => {
                const variationImageFile = variationFiles[index];
                const variationImageUrl = variationImageFile ? `/uploads/${variationImageFile.filename}` : null;
                return [productId, v.name, v.value, v.price_modifier, variationImageUrl];
            });

            if (variationValues.length > 0) {
                await db.query('INSERT INTO variations (product_id, name, value, price_modifier, image_url) VALUES ?', [variationValues]);
            }
        }
        await db.end();
        res.status(201).json({ message: 'Product added successfully', productId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update Product (Admin Only)
app.put('/api/products/:id', authMiddleware, adminMiddleware, upload.fields([
    { name: 'productImage', maxCount: 1 },
    { name: 'variationImages', maxCount: 10 }
]), async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const productId = req.params.id;
        const { name, description, category, price, variations } = req.body;

        const productImagePath = req.files && req.files.productImage && req.files.productImage.length > 0
            ? `/uploads/${req.files.productImage[0].filename}`
            : req.body.existingProductImage || null;

        await db.query(
            'UPDATE products SET name = ?, description = ?, category = ?, price = ?, image_url = ? WHERE id = ?',
            [name, description, category.toLowerCase(), price, productImagePath, productId]
        );

        if (variations) {
            await db.query('DELETE FROM variations WHERE product_id = ?', [productId]);

            const parsedVariations = JSON.parse(variations);
            const variationFiles = req.files['variationImages'] || [];

            if (parsedVariations && parsedVariations.length > 0) {
                const variationValues = parsedVariations.map((v, index) => {
                    const variationImageFile = variationFiles[index];
                    const variationImageUrl = variationImageFile ? `/uploads/${variationImageFile.filename}` : (v.existingImageUrl || null);
                    return [productId, v.name, v.value, v.price_modifier, variationImageUrl];
                });
                await db.query('INSERT INTO variations (product_id, name, value, price_modifier, image_url) VALUES ?', [variationValues]);
            }
        }
        await db.end();
        res.status(200).json({ message: 'Product updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete Product (Admin Only)
app.delete('/api/products/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const productId = req.params.id;

        // First, delete related variations
        await db.query('DELETE FROM variations WHERE product_id = ?', [productId]);

        // Then, delete the product
        const [result] = await db.query('DELETE FROM products WHERE id = ?', [productId]);

        await db.end();
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all products (No auth needed)
app.get('/api/products', async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const { category, search } = req.query; 
        let query = 'SELECT * FROM products';
        let params = [];

        // search query மற்றும் category இரண்டையும் கையாளும் logic
        if (category && search) {
            query = 'SELECT * FROM products WHERE LOWER(category) = ? AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
            params = [category.toLowerCase(), `%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`];
        } else if (category) {
            query = 'SELECT * FROM products WHERE LOWER(category) = ?';
            params = [category.toLowerCase()];
        } else if (search) {
            query = 'SELECT * FROM products WHERE LOWER(name) LIKE ? OR LOWER(description) LIKE ?';
            params = [`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`];
        }

        const [products] = await db.query(query, params);
        await db.end();
        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single product (No auth needed)
app.get('/api/products/:id', async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const productId = req.params.id;
        const [productRows] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
        if (productRows.length === 0) {
            await db.end();
            return res.status(404).json({ message: 'Product not found' });
        }
        const product = productRows[0];
        const [variationRows] = await db.query('SELECT * FROM variations WHERE product_id = ?', [productId]);
        product.variations = variationRows;
        await db.end();
        res.json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// --- REVIEWS ROUTES ---
// Get all reviews for a specific product
app.get('/api/products/:id/reviews', async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const productId = req.params.id;
        const [reviews] = await db.query('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [productId]);
        await db.end();
        res.json(reviews);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all reviews for all products (NEWLY ADDED)
app.get('/api/reviews', async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        // reviews அட்டவணையுடன் products அட்டவணையை இணைத்து product_name-ஐப் பெறவும்
        const [reviews] = await db.query(`
            SELECT r.*, p.name as product_name
            FROM reviews r
            JOIN products p ON r.product_id = p.id
            ORDER BY r.created_at DESC
        `);
        await db.end();
        res.json(reviews);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching all reviews' });
    }
});


// Post a new review for a product with image upload
app.post('/api/products/:id/reviews', upload.single('reviewImage'), async (req, res) => {
    try {
        const db = await mysql.createConnection(dbConfig);
        const productId = req.params.id;
        const { userName, userEmail, rating, reviewTitle, reviewText } = req.body;
        const reviewImagePath = req.file ? `/uploads/${req.file.filename}` : null;

        // Simple validation
        if (!userName || !userEmail || !rating || !reviewText) {
            await db.end();
            return res.status(400).json({ message: 'All required fields are required' });
        }

        const [result] = await db.query(
            'INSERT INTO reviews (product_id, user_name, user_email, rating, review_title, review_text, review_image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [productId, userName, userEmail, rating, reviewTitle, reviewText, reviewImagePath]
        );

        await db.end();
        res.status(201).json({ message: 'Review submitted successfully', reviewId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
