const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/ids', authMiddleware, favoriteController.getFavoriteIds);
router.get('/', authMiddleware, favoriteController.getFavorites);
router.post('/:listingId', authMiddleware, favoriteController.toggleFavorite);

module.exports = router;
