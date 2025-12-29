const mongoose = require('mongoose');

const performanceReviewSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewPeriod: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true }
  },
  reviewType: {
    type: String,
    enum: ['annual', 'mid-year', 'probation', 'quarterly', 'project-based'],
    default: 'annual'
  },
  ratings: {
    workQuality: { type: Number, min: 1, max: 5 },
    productivity: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    teamwork: { type: Number, min: 1, max: 5 },
    initiative: { type: Number, min: 1, max: 5 },
    leadership: { type: Number, min: 1, max: 5 },
    punctuality: { type: Number, min: 1, max: 5 },
    technicalSkills: { type: Number, min: 1, max: 5 }
  },
  overallRating: {
    type: Number,
    min: 1,
    max: 5
  },
  strengths: [String],
  areasOfImprovement: [String],
  goals: [{
    description: String,
    deadline: Date,
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending'
    }
  }],
  feedback: {
    type: String,
    required: true
  },
  employeeComments: String,
  status: {
    type: String,
    enum: ['draft', 'submitted', 'acknowledged', 'completed'],
    default: 'draft'
  },
  submittedDate: Date,
  acknowledgedDate: Date
}, {
  timestamps: true
});

// Calculate overall rating before saving
performanceReviewSchema.pre('save', function(next) {
  if (this.ratings) {
    const ratings = Object.values(this.ratings).filter(r => r !== undefined);
    if (ratings.length > 0) {
      this.overallRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    }
  }
  next();
});

module.exports = mongoose.model('PerformanceReview', performanceReviewSchema);
