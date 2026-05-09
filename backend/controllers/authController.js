const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { generateToken } = require('../middleware/auth');

// Practice Question 5: Login system — Register
const register = (req, res) => {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Name, email, password required' });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        if (results.length > 0) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        db.query(
            'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, phone || null],
            (err, result) => {
                if (err) return res.status(500).json({ success: false, message: err.message });

                const userId = result.insertId;
                const token = generateToken({ id: userId, email, name });

                res.status(201).json({
                    success: true,
                    message: 'Registered successfully',
                    token,
                    user: { id: userId, name, email, phone }
                });
            }
        );
    });
};

// Practice Question 5: Login system — Login
const login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = results[0];
        const isValid = bcrypt.compareSync(password, user.password);

        if (!isValid) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = generateToken({ id: user.id, email: user.email, name: user.name });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, phone: user.phone }
        });
    });
};

// Get current logged-in user
const getMe = (req, res) => {
    db.query('SELECT id, name, email, phone FROM users WHERE id = ?', [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

        res.json({ success: true, data: results[0] });
    });
};

module.exports = { register, login, getMe };