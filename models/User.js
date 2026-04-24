const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'employee'],
        default: 'employee'
    },
    employeeId: {
        type: String,
        unique: true,
        sparse: true
    },
    // --- পেরোল সিস্টেমের জন্য নতুন ফিল্ড ---
    basicSalary: {
        type: Number,
        default: 0 // এখানে এমপ্লয়ির মাসিক মূল বেতন থাকবে
    },
    designation: {
        type: String,
        default: 'Staff' // যেমন: Developer, Manager, etc.
    },
    joiningDate: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);