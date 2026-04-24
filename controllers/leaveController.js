const Leave = require('../models/Leave');

/**
 * ১. এমপ্লয়ি ছুটির আবেদন করবে
 */
exports.applyLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;

        const newLeave = new Leave({
            // verifyToken মিডলওয়্যার থেকে আসা ইউজারের আইডি
            employee: req.user.id,
            leaveType,
            startDate,
            endDate,
            reason
        });

        await newLeave.save();
        res.status(201).json({
            success: true,
            message: "Application Submitted Successfully",
            leave: newLeave
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Error in Applying Leave: " + err.message
        });
    }
};

/**
 * ২. এমপ্লয়ি শুধুমাত্র তার নিজের ছুটির হিস্ট্রি দেখবে
 */
exports.getMyLeaves = async (req, res) => {
    try {
        // URL প্যারামিটার থেকে আইডি নিচ্ছি, না থাকলে টোকেনের আইডি ব্যবহার করছি
        const userId = req.params.userId || req.user.id;

        const leaves = await Leave.find({ employee: userId }).sort({ appliedAt: -1 });

        // ডাটাবেসে কোনো রেকর্ড না থাকলেও এটি একটি খালি অ্যারে [] পাঠাবে, ৪‌০৪ দিবে না
        res.status(200).json(leaves);
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Error fetching leaves: " + err.message
        });
    }
};

/**
 * ৩. অ্যাডমিন সব আবেদন দেখবে (এমপ্লয়ি ডিটেইলস সহ)
 */
exports.getAllLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find()
            .populate('employee', 'name employeeId designation')
            .sort({ appliedAt: -1 });

        res.status(200).json(leaves);
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Admin Error: " + err.message
        });
    }
};

/**
 * ৪. অ্যাডমিন স্ট্যাটাস আপডেট করবে (Approved/Rejected)
 */
exports.updateLeaveStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const leave = await Leave.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!leave) {
            return res.status(404).json({ success: false, message: "Leave record not found" });
        }

        res.status(200).json({
            success: true,
            message: `The Application ${status} Successfully`,
            leave
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Update Error: " + err.message
        });
    }
};