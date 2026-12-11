const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    societyId: {
      type: String,
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true
    },
    createdBy: {
      type: String,
      required: true
    },
    createdByName: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending',
      index: true
    },
    updatedBy: {
      type: String,
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

complaintSchema.index({ societyId: 1, createdBy: 1, createdAt: -1 });
complaintSchema.index({ societyId: 1, status: 1, updatedAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);

