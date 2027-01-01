const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/user', authMiddleware, statsController.getUserStats);
router.get('/public', statsController.getPublicStats);

module.exports = router;
