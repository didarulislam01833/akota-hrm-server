const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// :userId প্যারামিটার যোগ করা হয়েছে
router.get('/my-leaves/:userId', verifyToken, leaveController.getMyLeaves);
router.post('/apply', verifyToken, leaveController.applyLeave);
router.get('/all', verifyToken, isAdmin, leaveController.getAllLeaves);
router.put('/update/:id', verifyToken, isAdmin, leaveController.updateLeaveStatus);

module.exports = router;