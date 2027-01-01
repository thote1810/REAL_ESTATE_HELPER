const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listingController');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/authMiddleware');

// Public listing feed (Sale or Rent) with filters
router.get('/', listingController.getListings);

// Get current user's listings
router.get('/user/my-listings', authMiddleware, listingController.getUserListings);

// Get single listing detail (optional auth so owner can preview drafts)
router.get('/:id', optionalAuthMiddleware, listingController.getListingById);

// Step 1: Create draft listing
router.post('/', authMiddleware, listingController.createDraft);

// Step 2: Update listing specs / publish
router.put('/:id', authMiddleware, listingController.updateListing);

// Toggle archive status
router.put('/:id/archive', authMiddleware, listingController.archiveListing);

// Delete listing
router.delete('/:id', authMiddleware, listingController.deleteListing);

module.exports = router;
