const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');
const { authMiddleware } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Upload multiple images to MySQL LONGBLOB
router.post('/upload/:listingId', authMiddleware, upload.array('images', 10), imageController.uploadImages);

// Stream raw image from MySQL
router.get('/:id', imageController.streamImage);

// Get image URLs for a listing
router.get('/listing/:listingId', imageController.getListingImages);

// Delete an image
router.delete('/:id', authMiddleware, imageController.deleteImage);

module.exports = router;
