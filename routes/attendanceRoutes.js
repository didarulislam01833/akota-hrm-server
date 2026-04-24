const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken } = require('../middleware/auth');

// ১. টেস্ট রাউট (এটি চেক করার জন্য যে এপিআই কাজ করছে কি না)
// URL: http://localhost:5000/api/attendance/test
router.get('/test', (req, res) => res.send("Attendance API is Working!"));

// ২. ড্যাশবোর্ড স্ট্যাটাস
router.get('/today-stats', verifyToken, attendanceController.getTodayStats);

// ৩. সব এমপ্লয়ির আজকের হাজিরা (যেটি আপনার এরর দিচ্ছে)
router.get('/all', verifyToken, attendanceController.getAllAttendance);

// ৪. ডেইলি চেক-ইন
router.post('/checkin', verifyToken, attendanceController.checkIn);

// ৫. রিপোর্ট
router.get('/report', verifyToken, attendanceController.getEmployeeReport);

module.exports = router;