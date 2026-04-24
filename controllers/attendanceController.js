const Attendance = require('../models/Attendance');
const User = require('../models/User'); // Employee ডাটা মূলত User মডেলে থাকে
const Setting = require('../models/Settings'); // বড় হাতের 'S' নিশ্চিত করুন
const mongoose = require('mongoose');

// হেল্পার ফাংশন: লোকাল ডেট পাওয়ার জন্য (YYYY-MM-DD)
const getLocalDate = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
};

// ১. ড্যাশবোর্ড স্ট্যাটাস (GET /api/attendance/today-stats)
exports.getTodayStats = async (req, res) => {
    try {
        const today = getLocalDate();

        // মোট এমপ্লয়ি সংখ্যা (User মডেল থেকে যাদের রোল employee)
        const totalEmployees = await User.countDocuments({ role: { $in: ['employee', 'Employee'] } });

        // আজকের উপস্থিতির রেকর্ড
        const todayAttendance = await Attendance.find({ date: today });

        const presentCount = todayAttendance.length;
        const lateCount = todayAttendance.filter(record => record.status === 'Late').length;

        // অনুপস্থিতি হিসাব (Total - Present)
        const absentCount = totalEmployees - presentCount;

        res.status(200).json({
            success: true,
            totalEmployees,
            present: presentCount,
            late: lateCount,
            absent: absentCount > 0 ? absentCount : 0,
            payroll: "৳0"
        });
    } catch (err) {
        console.error("❌ Today Stats Error:", err);
        res.status(500).json({
            success: false,
            message: "Error fetching today stats: " + err.message
        });
    }
};

// ২. সব হাজিরার রেকর্ড (GET /api/attendance/all)
exports.getAllAttendance = async (req, res) => {
    try {
        const today = getLocalDate();
        const records = await Attendance.find({ date: today })
            .populate({
                path: 'employee',
                select: 'name designation profilePicPath'
            })
            .sort({ 'checkIn.time': -1 });

        return res.status(200).json(records);
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Error fetching all attendance: " + err.message
        });
    }
};

// ৩. চেক-ইন লজিক (POST /api/attendance/checkin)
exports.checkIn = async (req, res) => {
    try {
        const { employeeId, lat, lng, deviceType } = req.body;

        if (!mongoose.Types.ObjectId.isValid(employeeId)) {
            return res.status(400).json({ success: false, message: "Invalid Employee ID format" });
        }

        const today = getLocalDate();
        const currentTime = new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        // সেটিংস থেকে অফিস লোকেশন নেওয়া
        const settings = await Setting.findOne() || {};
        const officeLat = settings?.officeLocation?.lat || 23.8103;
        const officeLng = settings?.officeLocation?.lng || 90.4125;
        const allowedRadius = settings?.allowedRadius || 200;

        let isOutdoor = false;
        if (lat && lng) {
            // Distance Calculation (Haversine Formula)
            const R = 6371e3;
            const φ1 = lat * Math.PI / 180;
            const φ2 = officeLat * Math.PI / 180;
            const Δφ = (officeLat - lat) * Math.PI / 180;
            const Δλ = (officeLng - lng) * Math.PI / 180;
            const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const distance = R * c;

            if (distance > allowedRadius) isOutdoor = true;
        }

        const attendance = await Attendance.findOneAndUpdate(
            { employee: employeeId, date: today },
            {
                employee: employeeId,
                date: today,
                checkIn: {
                    time: currentTime,
                    lat, lng,
                    deviceType: deviceType || 'Mobile',
                    locationName: isOutdoor ? 'Field/Outdoor' : 'Office'
                },
                status: 'Present',
                isOutdoor: isOutdoor
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        ).populate('employee', 'name designation profilePicPath');

        return res.status(200).json({
            success: true,
            message: "Check-in Successful",
            data: attendance
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Attendance Controller Error: " + err.message
        });
    }
};

// ৪. এমপ্লয়ি রিপোর্ট
exports.getEmployeeReport = async (req, res) => {
    try {
        const { employeeId, month } = req.query;
        if (!employeeId || !month) {
            return res.status(400).json({ success: false, message: "EmployeeId and Month are required" });
        }

        const records = await Attendance.find({
            employee: employeeId,
            date: { $regex: new RegExp(`^${month}`) }
        }).sort({ date: 1 });

        return res.status(200).json(records);
    } catch (err) {
        return res.status(500).json({ success: false, message: "Report Error: " + err.message });
    }
};