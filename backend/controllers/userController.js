const db = require('../config/db');

// GET ALL USERS — Practice Question 3: Search | Practice Question 4: Pagination
const getUsers = (req, res) => {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, email, phone FROM users WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    let params = [];

    // Practice Question 3: Search filter
    if (search) {
        query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
        countQuery += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term);
    }

    db.query(countQuery, params, (err, countResult) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        const total = countResult[0].total;
        const totalPages = Math.ceil(total / limit);

        query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
        const queryParams = [...params, limit, offset];

        db.query(query, queryParams, (err, results) => {
            if (err) return res.status(500).json({ success: false, message: err.message });

            res.json({
                success: true,
                data: results,
                pagination: {
                    currentPage: page,
                    totalPages: totalPages,
                    totalRecords: total,
                    limit: limit
                }
            });
        });
    });
};

// GET SINGLE USER
const getUserById = (req, res) => {
    const { id } = req.params;
    db.query('SELECT id, name, email, phone FROM users WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, data: results[0] });
    });
};

// CREATE USER — Practice Question 1: Phone | Practice Question 2: Duplicate email prevention
const createUser = (req, res) => {
    const { name, email, phone } = req.body;

    if (!name || !email) {
        return res.status(400).json({ success: false, message: 'Name and email required' });
    }

    // Practice Question 2: Prevent duplicate email
    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        if (results.length > 0) {
            return res.status(409).json({ success: false, message: 'Email already exists' });
        }

        // Practice Question 1: Added phone field
        db.query(
            'INSERT INTO users (name, email, phone) VALUES (?, ?, ?)',
            [name, email, phone || null],
            (err, result) => {
                if (err) return res.status(500).json({ success: false, message: err.message });

                res.status(201).json({
                    success: true,
                    message: 'User created',
                    data: { id: result.insertId, name, email, phone }
                });
            }
        );
    });
};

// UPDATE USER — Practice Question 1: Phone | Practice Question 2: Duplicate check
const updateUser = (req, res) => {
    const { id } = req.params;
    const { name, email, phone } = req.body;

    if (!name || !email) {
        return res.status(400).json({ success: false, message: 'Name and email required' });
    }

    db.query('SELECT * FROM users WHERE email = ? AND id != ?', [email, id], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        if (results.length > 0) {
            return res.status(409).json({ success: false, message: 'Email used by another user' });
        }

        db.query(
            'UPDATE users SET name=?, email=?, phone=? WHERE id=?',
            [name, email, phone || null, id],
            (err, result) => {
                if (err) return res.status(500).json({ success: false, message: err.message });
                if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'User not found' });

                res.json({ success: true, message: 'User updated', data: { id: parseInt(id), name, email, phone } });
            }
        );
    });
};

// DELETE USER
const deleteUser = (req, res) => {
    const { id } = req.params;

    db.query('DELETE FROM users WHERE id=?', [id], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'User not found' });

        res.json({ success: true, message: 'User deleted' });
    });
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };