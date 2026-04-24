const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
    // ১. কোম্পানি ইনফরমেশন
    companyName: {
        type: String,
        default: 'Akota Power Limited',
        trim: true
    },
    companyAddress: {
        type: String,
        default: 'Dhaka, Bangladesh',
        trim: true
    },

    // ২. অ্যাটেনডেন্স রুলস
    officeStartTime: {
        type: String,
        default: '09:00'
    },
    graceTime: {
        type: Number,
        default: 15 // ১৫ মিনিট গ্রেস পিরিয়ড
    },
    lateDaysForDeduction: {
        type: Number,
        default: 3 // প্রতি ৩ দিন দেরির জন্য ১ দিনের বেতন কাটা
    },

    // ৩. স্যালারি ব্রেকডাউন পারসেন্টেজ (Financial Logic)
    basicPercent: {
        type: Number,
        default: 60 // Basic 60%
    },
    houseRentPercent: {
        type: Number,
        default: 30 // House Rent 30%
    },
    conveyancePercent: {
        type: Number,
        default: 5 // Conveyance 5%
    },
    medicalPercent: {
        type: Number,
        default: 5 // Medical 5%
    }
}, {
    timestamps: true
});

// প্রোডাকশন লেভেলে মডেল ওভাররাইট এরর এড়াতে এই চেকটি জরুরি
module.exports = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);