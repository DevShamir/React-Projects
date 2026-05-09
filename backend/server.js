const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5000;

// Allow both local and Vercel frontend
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://localhost:5173',
        'https://your-vercel-app.vercel.app'  // Replace after Vercel deploy
    ],
    credentials: true
}));

app.use(bodyParser.json());

// Import routes
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');

// Use routes
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);

app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server running', port: PORT });
});

app.listen(PORT, () => {
    console.log('=================================');
    console.log('Server running on port', PORT);
    console.log('=================================');
});