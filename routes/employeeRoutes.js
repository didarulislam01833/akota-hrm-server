const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Employee = require('../models/Employee');
const { verifyToken, isAdmin } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// --- 1. Add Employee (POST) ---
router.post('/add', verifyToken, isAdmin, upload.fields([
    { name: 'nidFile', maxCount: 1 },
    { name: 'cvFile', maxCount: 1 },
    { name: 'profileImage', maxCount: 1 }
]), async (req, res) => {
    try {
        const employeeData = { ...req.body };

        if (req.files) {
            if (req.files['nidFile']) employeeData.nidPhotoPath = req.files['nidFile'][0].path;
            if (req.files['cvFile']) employeeData.cvPath = req.files['cvFile'][0].path;
            if (req.files['profileImage']) employeeData.profilePicPath = req.files['profileImage'][0].path;
        }

        if (!employeeData.employeeId) {
            employeeData.employeeId = "EMP-" + Date.now().toString().slice(-6);
        }

        if (!employeeData.password) {
            const salt = await bcrypt.genSalt(10);
            employeeData.password = await bcrypt.hash("123456", salt);
        }

        const newEmployee = new Employee(employeeData);
        const savedEmployee = await newEmployee.save();

        res.status(201).json({
            success: true,
            message: "Employee Created Successfully",
            data: savedEmployee
        });
    } catch (err) {
        console.error("Employee Add Error:", err.message);
        res.status(400).json({ success: false, message: "Save Failed: " + err.message });
    }
});

// --- 2. Get All Employees (GET) ---
// দিদারুল ভাই, এখান থেকে 'isAdmin' সরিয়ে দিচ্ছি। 
// কারণ এমপ্লয়িরাও যখন টাস্ক ম্যানেজারে ঢুকবে, তখন ড্রপডাউন লোড করার জন্য তাদের এই লিস্টটা দেখার এক্সেস লাগবে।
router.get('/', verifyToken, async (req, res) => {
    try {
        // শুধুমাত্র নাম এবং আইডি রিটার্ন করছি যা ড্রপডাউনের জন্য দরকার
        const employees = await Employee.find().select('name _id').sort({ name: 1 });
        res.status(200).json(employees);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// --- 3. Get Single Employee by ID (GET) ---
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await Employee.findById(id).select('-password');

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee Not Found!" });
        }

        res.status(200).json(employee);
    } catch (err) {
        console.error("Fetch Error:", err.message);
        res.status(500).json({ success: false, message: "Server Error: " + err.message });
    }
});

// --- 4. Update Employee (PUT) ---
router.put('/update/:id', verifyToken, isAdmin, upload.fields([
    { name: 'nidFile', maxCount: 1 },
    { name: 'cvFile', maxCount: 1 },
    { name: 'profileImage', maxCount: 1 }
]), async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        if (req.files) {
            if (req.files['nidFile']) updateData.nidPhotoPath = req.files['nidFile'][0].path;
            if (req.files['cvFile']) updateData.cvPath = req.files['cvFile'][0].path;
            if (req.files['profileImage']) updateData.profilePicPath = req.files['profileImage'][0].path;
        }

        const updatedEmployee = await Employee.findByIdAndUpdate(id, updateData, { new: true });

        if (!updatedEmployee) {
            return res.status(404).json({ success: false, message: "Employee not found" });
        }

        res.status(200).json({
            success: true,
            message: "Updated successfully",
            data: updatedEmployee
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// --- 5. Delete Employee (DELETE) ---
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const result = await Employee.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ success: false, message: "Employee not found" });
        res.status(200).json({ success: true, message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;