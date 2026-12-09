const mongoose = require('mongoose');

const ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed'];

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Your name is required'], trim: true, maxlength: 80 },
    phone: {
      type: String,
      required: [true, 'A phone number is required'],
      trim: true,
      maxlength: 20,
    },
    email: {
      type: String,
      required: [true, 'An email address is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address'],
    },
    service: { type: String, trim: true, default: 'Not specified' },
    projectLocation: { type: String, trim: true, maxlength: 120, default: '' },
    message: { type: String, required: [true, 'Please tell us about your project'], trim: true, maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'New', index: true },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    source: { type: String, trim: true, default: 'Website' },
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
module.exports.ENQUIRY_STATUSES = ENQUIRY_STATUSES;
