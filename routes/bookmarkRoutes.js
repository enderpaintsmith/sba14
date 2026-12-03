import express from 'express';
import mongoose from 'mongoose';
import Bookmark from '../models/Bookmark.js';
import { authMiddleware } from '../utils/auth.js';

const router = express.Router();

// Protect ALL bookmark routes with JWT authentication
router.use(authMiddleware);

// POST /api/bookmarks
// Create a new bookmark
router.post('/', async (req, res) => {
    try {
        const { title, url, description } = req.body;

        // Validate required fields
        const validTitle = typeof title === 'string' &&
            title.trim().length > 0;

        const validUrl = typeof url === 'string' &&
            url.trim().length > 0;

        if (!validTitle || !validUrl) {
            return res.status(400).json({
                error: 'Title and URL are required'
            });
        }

        // Associate the bookmark with the authenticated user
        const bookmark = await Bookmark.create({
            title,
            url,
            description,
            user: req.user.id
        });

        res.status(201).json(bookmark);

    } catch (error) {
        res.status(500).json({
            error: 'Failed to create bookmark'
        });
    }
});

// GET /api/bookmarks
// Retrieve all bookmarks belonging to the authenticated user
router.get('/', async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({
            user: req.user.id
        });

        res.status(200).json(bookmarks);

    } catch (error) {
        res.status(500).json({
            error: 'Failed to retrieve bookmarks'
        });
    }
});

// GET /api/bookmarks/:id
// Retrieve a specific bookmark owned by the user
router.get('/:id', async (req, res) => {
    try {
        // Validate the MongoDB document ID
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                error: 'Invalid bookmark ID'
            });
        }

        // Check both bookmark ID and ownership
        // Only a verified user can view their own notes
        const bookmark = await Bookmark.findOne({
            _id: req.params.id,
            user: req.user.id
        });
        // 404 keeps information private by not confirming bookmarks
        // other users created exist
        if (!bookmark) {
            return res.status(404).json({
                error: 'Bookmark not found'
            });
        }

        res.status(200).json(bookmark);

    } catch (error) {
        res.status(500).json({
            error: 'Failed to retrieve bookmark'
        });
    }
});

// PUT /api/bookmarks/:id
// Update a bookmark owned by the authenticated user
router.put('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                error: 'Invalid bookmark ID'
            });
        }

        const { title, url, description } = req.body;

        // Validate required fields
        const validTitle = typeof title === 'string' &&
            title.trim().length > 0;

        const validUrl = typeof url === 'string' &&
            url.trim().length > 0;

        if (!validTitle || !validUrl) {
            return res.status(400).json({
                error: 'Title and URL are required'
            });
        }

        // Only allow specific fields to be updated
        // Check ownership before modifying the document
        const bookmark = await Bookmark.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                title,
                url,
                description
            },
            {
                // return updated document
                // apply mongoose schema validation to update
                new: true,
                runValidators: true
            }
        );

        if (!bookmark) {
            return res.status(404).json({
                error: 'Bookmark not found'
            });
        }

        res.status(200).json(bookmark);

    } catch (error) {
        res.status(500).json({
            error: 'Failed to update bookmark'
        });
    }
});

// DELETE /api/bookmarks/:id
// Delete a bookmark owned by the authenticated user
router.delete('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                error: 'Invalid bookmark ID'
            });
        }

        // Only delete the bookmark if ownership matches
        const bookmark = await Bookmark.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!bookmark) {
            return res.status(404).json({
                error: 'Bookmark not found'
            });
        }

        res.status(200).json({
            message: 'Bookmark deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: 'Failed to delete bookmark'
        });
    }
});

export default router;