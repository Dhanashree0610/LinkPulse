
const express = require('express');
const crypto = require('crypto');
const URL = require('../models/URL');

const router = express.Router();

// 1. SHORTEN A URL
router.post('/shorten', async (req, res) => {
    try {
        const { originalUrl } = req.body;

        if (!originalUrl) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a URL'
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new globalThis.URL(originalUrl);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid URL'
            });
        }

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: 'Only HTTP and HTTPS URLs are allowed'
            });
        }

        let shortCode;
        let existingUrl;

        do {
            shortCode = crypto.randomBytes(4).toString('hex');
            existingUrl = await URL.findOne({ shortCode });
        } while (existingUrl);

        const newUrl = await URL.create({
            originalUrl: parsedUrl.href,
            shortCode,
            shortUrl: `http://localhost:5000/api/urls/${shortCode}`
        });

        res.status(201).json({
            success: true,
            message: 'URL shortened successfully!',
            data: newUrl
        });

    } catch (error) {
        console.error('Shorten URL error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 2. GET ALL SHORTENED URLS
router.get('/', async (req, res) => {
    try {
        const urls = await URL.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: urls.length,
            data: urls
        });

    } catch (error) {
        console.error('Get URLs error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 3. DELETE A SHORTENED URL
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid URL ID'
            });
        }

        const deletedUrl = await URL.findByIdAndDelete(id);

        if (!deletedUrl) {
            return res.status(404).json({
                success: false,
                message: 'URL not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'URL deleted successfully!'
        });

    } catch (error) {
        console.error('Delete URL error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 4. GET URL ANALYTICS
router.get('/analytics/:shortCode', async (req, res) => {
    try {
        const url = await URL.findOne({
            shortCode: req.params.shortCode
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: 'URL not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                originalUrl: url.originalUrl,
                shortUrl: url.shortUrl,
                shortCode: url.shortCode,
                totalClicks: url.clicks,
                createdAt: url.createdAt,
                expiresAt: url.expiresAt
            }
        });

    } catch (error) {
        console.error('Analytics error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 5. REDIRECT TO ORIGINAL URL
router.get('/:shortCode', async (req, res) => {
    try {
        const url = await URL.findOne({
            shortCode: req.params.shortCode
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: 'Short URL not found'
            });
        }

        if (url.expiresAt && url.expiresAt < new Date()) {
            return res.status(410).json({
                success: false,
                message: 'This link has expired'
            });
        }

        url.clicks += 1;
        await url.save();

        res.redirect(url.originalUrl);

    } catch (error) {
        console.error('Redirect error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
