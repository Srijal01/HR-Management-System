const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  clockIn: {
    type: Date,
    required: true
  },
  clockOut: {
    type: Date
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'half-day', 'work-from-home'],
    default: 'present'
  },
  workHours: {
    type: Number,
    default: 0
  },
  notes: {
    type: String
  },
  location: {
    type: String
  },
  ipAddress: String
}, {
  timestamps: true
});

// Calculate work hours before saving
attendanceSchema.pre('save', function(next) {
  if (this.clockOut && this.clockIn) {
    const diff = this.clockOut - this.clockIn;
    this.workHours = diff / (1000 * 60 * 60); // Convert to hours
  }
  next();
});

// Compound index for employee and date
attendanceSchema.index({ employee: 1, date: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
