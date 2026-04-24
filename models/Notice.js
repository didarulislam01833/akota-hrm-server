const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['General', 'Urgent', 'Holiday', 'Event'],
        default: 'General'
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee', // অ্যাডমিনের নাম দেখানোর জন্য
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Notice', noticeSchema);