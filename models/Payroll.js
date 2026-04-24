const mongoose = require('mongoose');

const PayrollSchema = new mongoose.Schema({
    // ১. কর্মচারীর রেফারেন্স (কন্ট্রোলার অনুযায়ী 'User' রেফারেন্স দেওয়া হলো)
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // এখানে 'User' হবে যদি আপনার এমপ্লয়ি মডেলের নাম User হয়
        required: true
    },

    // ২. স্যালারি মাস (যেমন: "2026-04")
    month: {
        type: String,
        required: true
    },

    // ৩. গ্রস স্যালারি
    grossSalary: {
        type: Number,
        required: true
    },

    // ৪. স্যালারি ব্রেকডাউন
    basic: {
        type: Number,
        required: true
    },
    houseRent: {
        type: Number,
        required: true
    },
    conveyance: {
        type: Number,
        required: true
    },
    medical: {
        type: Number,
        required: true
    },

    // ৫. বোনাস এবং ডিডাকশন
    festivalBonus: {
        type: Number,
        default: 0
    },
    deductions: {
        type: Number,
        default: 0
    },

    // ৬. নিট পে-অ্যাবল (Final Salary)
    netPayable: {
        type: Number,
        required: true
    },

    // ৭. স্ট্যাটাস
    status: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending'
    },

    // ৮. অতিরিক্ত ট্র্যাকিং ফিল্ডস
    paymentDate: {
        type: Date,
        default: null
    },
    generatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }
}, {
    timestamps: true // এটি অটোমেটিক createdAt (জেনারেশন টাইম) এবং updatedAt তৈরি করবে
});

// একই এমপ্লয়ির একই মাসে ডুপ্লিকেট এন্ট্রি রোধ করতে ইউনিক ইনডেক্স
PayrollSchema.index({ employee: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', PayrollSchema);