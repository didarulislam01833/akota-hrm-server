const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const fs = require('fs');

// ১. ফাইল আপলোড কনফিগারেশন (Multer)
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });

const employeeUploads = upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'nidFile', maxCount: 1 },
    { name: 'cvFile', maxCount: 1 }
]);

// ২. নতুন এমপ্লয়ি যোগ করা (POST: /api/employees/add)
router.post('/add', employeeUploads, async (req, res) => {
    try {
        const { name, email, phone, designation, department, salary, nidNumber, presentAddress } = req.body;

        const existing = await Employee.findOne({ email });
        if (existing) {
            return res.status(400).json({ success: false, message: "Email already exists" });
        }

        const profilePicPath = req.files['profileImage'] ? req.files['profileImage'][0].path : '';
        const nidPhotoPath = req.files['nidFile'] ? req.files['nidFile'][0].path : '';
        const cvPath = req.files['cvFile'] ? req.files['cvFile'][0].path : '';

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const newEmployee = new Employee({
            name, email, password: hashedPassword,
            employeeId: `EMP${Date.now().toString().slice(-4)}`,
            phone, designation, department,
            salary: Number(salary) || 0,
            nidNumber, presentAddress,
            profilePicPath, nidPhotoPath, cvPath,
            role: 'employee', status: 'Active'
        });

        await newEmployee.save();
        res.status(201).json({ success: true, message: "Employee added successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Database Error: " + err.message });
    }
});

// ৩. সব এমপ্লয়ি লিস্ট দেখা (GET: /api/employees)
router.get('/', async (req, res) => {
    try {
        const employees = await Employee.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json(employees);
    } catch (err) {
        res.status(500).json({ success: false, message: "Fetch Error: " + err.message });
    }
});

// ৪. নির্দিষ্ট এমপ্লয়ির প্রোফাইল দেখা (GET: /api/employees/:id)
// এই রুটটি না থাকার কারণেই আপনার Profile 404 আসছিল
router.get('/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id).select('-password');
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee Bio-Data Not Found!" });
        }
        res.status(200).json(employee);
    } catch (err) {
        console.error("🔥 Profile Fetch Error:", err);
        res.status(500).json({ success: false, message: "Server Error: " + err.message });
    }
});

// ৫. এমপ্লয়ি ডিলিট করা (DELETE: /api/employees/:id)
router.delete('/:id', async (req, res) => {
    try {
        const result = await Employee.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ success: false, message: "Employee not found to delete" });
        }
        res.status(200).json({ success: true, message: "Employee deleted successfully!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Delete Error: " + err.message });
    }
});

module.exports = router;