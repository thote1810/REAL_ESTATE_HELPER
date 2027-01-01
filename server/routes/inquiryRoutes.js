const express = require('express');
const router = express.Router();
const inquiryController = require('../controllers/inquiryController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/:id/inquiries', authMiddleware, inquiryController.createInquiry);
router.get('/:id/inquiries', authMiddleware, inquiryController.getListingInquiries);

module.exports = router;
