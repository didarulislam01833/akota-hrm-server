const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController'); // কন্ট্রোলার ইম্পোর্ট
const authMiddleware = require('../middleware/authMiddleware');

/**
 * ১. সেটিংস ডাটা নিয়ে আসা (GET)
 * URL: /api/settings
 */
router.get(
    '/',
    authMiddleware.verifyToken,
    settingsController.getSettings // কন্ট্রোলার ফাংশন ব্যবহার
);

/**
 * ২. সেটিংস আপডেট বা সেভ করা (POST)
 * URL: /api/settings
 */
router.post(
    '/',
    authMiddleware.verifyToken,
    authMiddleware.isAdmin, // শুধুমাত্র অ্যাডমিন সেটিংস পরিবর্তন করতে পারবে
    settingsController.updateSettings // কন্ট্রোলার ফাংশন ব্যবহার
);

module.exports = router;