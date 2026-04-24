const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    date: {
        type: String,
        required: true
    },
    checkIn: {
        time: { type: String },
        lat: { type: Number },
        lng: { type: Number },
        locationName: { type: String, default: 'Office' },
        deviceType: {
            type: String,
            enum: ['Device', 'Mobile'],
            default: 'Device'
        }
    },
    checkOut: {
        time: { type: String },
        lat: { type: Number },
        lng: { type: Number },
        locationName: { type: String, default: 'Office' }
    },
    status: {
        type: String,
        enum: ['Present', 'Late', 'Absent', 'On Leave'],
        default: 'Present'
    },
    isOutdoor: {
        type: Boolean,
        default: false
    },
    totalHours: {
        type: Number,
        default: 0
    },
    note: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

AttendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);