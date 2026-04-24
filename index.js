require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Database Connection
connectDB();

const app = express();
const port = process.env.PORT || 5000;

// --- ১. মিডলওয়্যার ---
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// --- ২. রাুট ইম্পোর্ট ---
const authRoutes = require('./routes/authRoutes');
const payrollRoutes = require('./routes/payrollRoutes');

// ❌ ভুল ছিল এখানে: আপনি employeeRoutes এর জায়গায় userRoutes ইম্পোর্ট করেছিলেন
// ✅ ফিক্স: এখন সঠিক employeeRoutes ফাইলটি ইম্পোর্ট করা হয়েছে
const employeeRoutes = require('./routes/employeeRoutes');

const settingRoutes = require('./routes/settingsRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const taskRoutes = require('./routes/taskRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

// --- ৩. এপিআই রাুট মাউন্টিং ---
app.use('/api/auth', authRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/employees', employeeRoutes); // এখন এটি সঠিক ফাইলে (employeeRoutes.js) হিট করবে
app.use('/api/settings', settingRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/leaves', leaveRoutes);

// ৪. বেস ইউআরএল চেক
app.get('/', (req, res) => {
    res.send('HRM Server for Akota Power Limited is Running Smoothly');
});

// ৫. ক্যাচ-অল 404
app.use((req, res, next) => {
    console.log(`❌ 404 Hit: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        message: `Route not found - ${req.originalUrl}`
    });
});

// ৬. গ্লোবাল এরর হ্যান্ডলার
app.use((err, req, res, next) => {
    console.error("🔥 Internal Server Error:", err.stack);
    res.status(500).json({
        success: false,
        message: "Something went wrong on the server!",
        error: err.message
    });
});

app.listen(port, () => {
    console.log(`🚀 Server is running on port ${port}`);
});