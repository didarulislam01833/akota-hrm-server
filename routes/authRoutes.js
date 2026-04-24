const express = require('express');
const router = express.Router();
const { login, register } = require('../controllers/authController');

// ১. লগইন রাউট (POST)
// URL: http://localhost:5000/api/auth/login
router.post('/login', login);

// ২. রেজিস্ট্রেশন রাউট (POST) - এটি দিয়ে আপনি প্রথম এডমিন তৈরি করবেন
// URL: http://localhost:5000/api/auth/register
router.post('/register', register);

module.exports = router;