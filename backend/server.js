
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const urlRoutes = require('./routes/urlRoutes');
const URL = require('./models/URL');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to LinkPulse API!',
        status: 'Backend is running successfully'
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'LinkPulse server is healthy!'
    });
});

// URL routes
app.use('/api/urls', urlRoutes);

// Get all shortened URLs
app.get('/api/urls', async (req, res) => {
    try {
        const urls = await URL.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: urls.length,
            data: urls
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Start server after MongoDB connects
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!');

        app.listen(PORT, () => {
            console.log(`LinkPulse server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Failed:', error.message);
    });
