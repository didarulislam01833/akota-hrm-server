const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// ১. সব নোটিশ দেখা (অ্যাডমিন এবং এমপ্লয়ি উভয়ই পারবে)
router.get('/all', verifyToken, noticeController.getAllNotices);

// ২. নতুন নোটিশ তৈরি করা (শুধুমাত্র অ্যাডমিন)
router.post('/create', verifyToken, isAdmin, noticeController.createNotice);

// ৩. নোটিশ ডিলিট করা (শুধুমাত্র অ্যাডমিন)
router.delete('/:id', verifyToken, isAdmin, noticeController.deleteNotice);

module.exports = router;