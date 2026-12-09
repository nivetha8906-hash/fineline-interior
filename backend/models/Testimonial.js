const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Customer name is required'], trim: true, maxlength: 80 },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    review: { type: String, required: [true, 'A review is required'], trim: true, maxlength: 1200 },
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      default: 5,
    },
    photo: { type: String, trim: true, default: '' },
    projectType: { type: String, trim: true, maxlength: 80, default: '' },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
