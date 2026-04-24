const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        select: false // কুয়েরি করার সময় পাসওয়ার্ড হাইড থাকবে
    },
    role: {
        type: String,
        enum: ['admin', 'employee'],
        default: 'employee'
    },
    employeeId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    presentAddress: {
        type: String,
        required: true
    },
    designation: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    salary: { // এই নামটাই আমরা পে-রোল ক্যালকুলেশনে ব্যবহার করব
        type: Number,
        required: true,
        default: 0
    },
    nidNumber: {
        type: String,
        required: true
    },
    cvPath: {
        type: String,
        required: false,
        default: ''
    },
    nidPhotoPath: {
        type: String,
        required: false,
        default: ''
    },
    profilePicPath: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, {
    timestamps: true
});

// মঙ্গুজ অটোমেটিক 'employees' কালেকশন তৈরি করবে আপনার কম্পাস অনুযায়ী
module.exports = mongoose.model('Employee', EmployeeSchema);