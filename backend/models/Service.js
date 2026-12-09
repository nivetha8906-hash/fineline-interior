const mongoose = require('mongoose');
const { slugify } = require('../utils/slugify');

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Service title is required'], trim: true, maxlength: 120 },
    slug: { type: String, trim: true, lowercase: true },
    shortDescription: {
      type: String,
      required: [true, 'A short description is required'],
      trim: true,
      maxlength: 300,
    },
    description: { type: String, required: [true, 'Service description is required'], trim: true },
    image: { type: String, required: [true, 'A service image is required'], trim: true },
    icon: { type: String, trim: true, default: 'Home' },
    features: { type: [String], default: [] },
    startingPrice: { type: String, trim: true, maxlength: 60, default: '' },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

serviceSchema.pre('validate', function setSlug(next) {
  if (!this.slug && this.title) this.slug = slugify(this.title);
  next();
});

serviceSchema.index({ slug: 1 }, { unique: true });

module.exports = mongoose.model('Service', serviceSchema);
