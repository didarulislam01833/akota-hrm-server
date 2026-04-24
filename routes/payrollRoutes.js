const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * ১. পে-রোল জেনারেট (POST)
 * URL: http://localhost:5000/api/payroll/generate
 */
router.post(
    '/generate',
    authMiddleware.verifyToken,
    authMiddleware.isAdmin,
    // সরাসরি কন্ট্রোলারের সঠিক ফাংশনটি ব্যবহার করা হলো
    payrollController.generateMonthlyPayroll
);

/**
 * ২. পে-রোল হিস্ট্রি (GET)
 * URL: http://localhost:5000/api/payroll/history
 */
router.get(
    '/history',
    authMiddleware.verifyToken,
    authMiddleware.isAdmin,
    payrollController.getPayrollHistory
);

/**
 * ৩. স্ট্যাটাস আপডেট (PATCH)
 * URL: http://localhost:5000/api/payroll/69e8a50... (ফ্রন্টএন্ড অনুযায়ী সহজ করা হলো)
 * অথবা আপনার ফ্রন্টএন্ড যদি /status/:id চায় তবে সেটিও কাজ করবে
 */
router.patch(
    '/:id', // ফ্রন্টএন্ড থেকে সরাসরি আইডি পাঠালে এটি কাজ করবে
    authMiddleware.verifyToken,
    authMiddleware.isAdmin,
    payrollController.updatePayrollStatus
);

// বিকল্প রাউট (নিরাপত্তার জন্য যদি আপনার ফ্রন্টএন্ড /status/:id এ রিকোয়েস্ট পাঠায়)
router.patch(
    '/status/:id',
    authMiddleware.verifyToken,
    authMiddleware.isAdmin,
    payrollController.updatePayrollStatus
);

module.exports = router;