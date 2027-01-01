const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// All admin endpoints require valid auth token AND verified admin role in MySQL
router.use(authMiddleware, adminMiddleware);

router.get('/stats', adminController.getAdminStats);
router.get('/listings', adminController.getAdminListings);
router.patch('/listings/:id/approve', adminController.approveListing);
router.patch('/listings/:id/decline', adminController.declineListing);

module.exports = router;
