const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes (Anyone can access these)
router.post('/register', registerUser);
router.post('/login', loginUser);

// Private route (Notice the 'protect' middleware sits right in the middle!)
router.get('/profile', protect, (req, res) => {
  res.status(200).json({ 
    message: "Success! You made it past the security guard.", 
    user: req.user 
  });
});

module.exports = router;