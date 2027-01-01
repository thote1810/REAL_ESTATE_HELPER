const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

// OTP-verified signup flow (replaces unverified direct POST /register)
router.post('/register/send-otp', authController.sendSignupOtp);
router.post('/register/verify-otp', authController.verifySignupOtp);
router.post('/register/resend-otp', authController.resendSignupOtp);

// Existing login and session routes
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
