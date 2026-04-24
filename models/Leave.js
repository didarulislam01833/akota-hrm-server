const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema({
    // ১. এমপ্লয়ি রেফারেন্স
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },

    // ২. ছুটির ধরণ (আপনার ড্রপডাউন অনুযায়ী)
    leaveType: {
        type: String,
        enum: ['Sick Leave', 'Casual Leave', 'Annual Leave', 'Others'],
        required: true
    },

    // ৩. সময়কাল
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },

    // ৪. কারণ
    reason: {
        type: String,
        required: true
    },

    // ৫. স্ট্যাটাস (অ্যাডমিন এটি পরিবর্তন করবে)
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },

    // ৬. আবেদনের সময়
    appliedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true // createdAt এবং updatedAt অটোমেটিক যোগ হবে
});

module.exports = mongoose.model('Leave', LeaveSchema);