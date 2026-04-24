const Employee = require('../models/Employee');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ১. রেজিস্ট্রেশন কন্ট্রোলার
exports.register = async (req, res) => {
    try {
        const {
            name, email, password, role, employeeId,
            phone, presentAddress, nidNumber,
            designation, department, salary
        } = req.body;

        let existingUser = await Employee.findOne({ $or: [{ email }, { employeeId }] });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email or Employee ID already registered."
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new Employee({
            name,
            email,
            password: hashedPassword,
            role: role ? role.toLowerCase() : 'employee',
            employeeId: employeeId || `APL-${Date.now().toString().slice(-6)}`,
            phone: phone || "01XXXXXXXXX",
            presentAddress: presentAddress || "Dhaka, Bangladesh",
            nidNumber: nidNumber || "N/A",
            designation: designation || (role === 'admin' ? "Administrator" : "Staff"),
            department: department || (role === 'admin' ? "IT/Admin" : "General"),
            salary: salary || 0
        });

        await newUser.save();

        res.status(201).json({
            success: true,
            message: "Registration successful! You can now login."
        });

    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({
            success: false,
            message: "Server Error: " + err.message
        });
    }
};

// ২. লগইন কন্ট্রোলার
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // ইমেইল চেক (পাসওয়ার্ডসহ ডাটা আনা)
        const user = await Employee.findOne({ email }).select('+password');

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "No account found with this email!"
            });
        }

        // পাসওয়ার্ড মিলানো
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Incorrect password! Please try again."
            });
        }

        // টোকেন তৈরি
        const secret = process.env.JWT_SECRET || 'akota_power_secret_key_2026';
        const token = jwt.sign(
            { id: user._id, role: user.role },
            secret,
            { expiresIn: '1d' }
        );

        // রেসপন্স পাঠানো
        res.status(200).json({
            success: true,
            token,
            user: {
                _id: user._id,      // ফ্রন্টএন্ডের জন্য এটি জরুরি
                id: user._id,       // ব্যাকআপ হিসেবে রাখা হলো
                name: user.name,
                role: user.role,
                employeeId: user.employeeId,
                email: user.email
            }
        });

    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({
            success: false,
            message: "Technical Problem in Login: " + err.message
        });
    }
};