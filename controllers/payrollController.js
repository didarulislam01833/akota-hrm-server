const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee'); // সংশোধিত: User এর বদলে Employee মডেল
const Attendance = require('../models/Attendance');
const mongoose = require('mongoose');

/**
 * ১. মাসিক পেরোল জেনারেট করা
 */
exports.generateMonthlyPayroll = async (req, res) => {
    try {
        const { employeeId, month } = req.body;

        console.log("-----------------------------------------");
        console.log("🚀 Generating Payroll for ID:", employeeId);
        console.log("📅 Targeted Month:", month);

        // ১. ভ্যালিডেশন চেক
        if (!employeeId || !month) {
            return res.status(400).json({
                success: false,
                message: "Employee ID and Month are required!"
            });
        }

        // ২. মঙ্গোডিবি আইডি ফরম্যাট চেক
        if (!mongoose.Types.ObjectId.isValid(employeeId)) {
            console.error("❌ Invalid ID format received:", employeeId);
            return res.status(400).json({
                success: false,
                message: "Invalid Employee ID format."
            });
        }

        // ৩. কর্মচারীকে 'Employee' কালেকশনে খোঁজা
        const employee = await Employee.findById(employeeId);

        if (!employee) {
            console.error("❌ No Employee found in 'employees' collection for ID:", employeeId);
            return res.status(404).json({
                success: false,
                message: "Employee not found in database. Please check if they are registered as an employee."
            });
        }

        console.log("✅ Employee Found:", employee.name);

        // ৪. স্যালারি চেক (আপনার মডেলে ফিল্ডের নাম 'salary')
        const grossSalary = Number(employee.salary) || 0;

        if (grossSalary <= 0) {
            console.error("❌ Salary is 0 or undefined for:", employee.name);
            return res.status(400).json({
                success: false,
                message: `Salary is not set for ${employee.name}. Please update employee profile.`
            });
        }

        /**
         * ৫. এটেনডেন্স রেকর্ড এনালাইসিস
         */
        const attendanceRecords = await Attendance.find({
            employeeId: employeeId,
            date: { $regex: month, $options: 'i' }
        });

        const lateDays = attendanceRecords.filter(record => record.status === 'Late').length;
        console.log("🕒 Late Days Counted:", lateDays);

        // ৬. পেনাল্টি লজিক (প্রতি ৫ দিন দেরির জন্য ১ দিনের বেতন কাটা)
        const dailySalary = grossSalary / 30;
        const deductionUnits = Math.floor(lateDays / 5);
        const latePenalty = Math.round(deductionUnits * dailySalary);

        // ৭. পেরোল ডাটা অবজেক্ট তৈরি
        const payrollData = {
            employee: employeeId,
            month: month,
            grossSalary: grossSalary,
            basic: Math.round(grossSalary * 0.60),
            houseRent: Math.round(grossSalary * 0.30),
            conveyance: Math.round(grossSalary * 0.05),
            medical: Math.round(grossSalary * 0.05),
            deductions: latePenalty,
            netPayable: Math.round(grossSalary - latePenalty),
            status: 'Pending',
            generatedBy: req.user ? (req.user._id || req.user.id) : null
        };

        // ৮. ডাটাবেজে সেভ বা আপডেট করা (Upsert)
        const payroll = await Payroll.findOneAndUpdate(
            { employee: employeeId, month: month },
            { $set: payrollData },
            { upsert: true, new: true, runValidators: true }
        );

        console.log("💰 Payroll Success for:", employee.name);
        console.log("-----------------------------------------");

        return res.status(200).json({
            success: true,
            message: `Success! Payroll Generated for ${month}. Late days: ${lateDays}. Penalty: ৳${latePenalty}`,
            data: payroll
        });

    } catch (err) {
        console.error("🔥 CRITICAL ERROR IN CONTROLLER:", err);
        return res.status(500).json({
            success: false,
            message: "Server Error: " + err.message
        });
    }
};

/**
 * ২. পেরোল হিস্ট্রি দেখা
 */
exports.getPayrollHistory = async (req, res) => {
    try {
        // 'Employee' মডেল থেকে পপুলেট করা হচ্ছে
        const history = await Payroll.find()
            .populate({
                path: 'employee',
                model: 'Employee', // নিশ্চিত করা যে সঠিক মডেল ব্যবহার হচ্ছে
                select: 'name email designation'
            })
            .sort({ createdAt: -1 });

        return res.status(200).json(history);
    } catch (err) {
        console.error("🔥 History Fetch Error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch payroll history" });
    }
};

/**
 * ৩. পেমেন্ট স্ট্যাটাস আপডেট করা
 */
exports.updatePayrollStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['Pending', 'Paid'].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value" });
        }

        const payroll = await Payroll.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    status: status,
                    paymentDate: status === 'Paid' ? new Date() : null
                }
            },
            { new: true }
        );

        if (!payroll) {
            return res.status(404).json({ success: false, message: "Payroll record not found" });
        }

        return res.status(200).json({ success: true, data: payroll });
    } catch (err) {
        console.error("🔥 Status Update Error:", err);
        return res.status(500).json({ success: false, message: "Failed to update status" });
    }
};