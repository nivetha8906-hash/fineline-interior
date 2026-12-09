const mongoose = require('mongoose');
const { slugify } = require('../utils/slugify');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Project title is required'], trim: true, maxlength: 120 },
    slug: { type: String, trim: true, lowercase: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please choose a category'],
    },
    location: { type: String, required: [true, 'Location is required'], trim: true, maxlength: 120 },
    year: { type: Number, min: 1990, max: 2100 },
    area: { type: String, trim: true, maxlength: 60, default: '' },
    style: { type: String, trim: true, maxlength: 80, default: '' },
    duration: { type: String, trim: true, maxlength: 60, default: '' },
    client: { type: String, trim: true, maxlength: 120, default: '' },
    shortDescription: {
      type: String,
      required: [true, 'A short description is required'],
      trim: true,
      maxlength: 320,
    },
    description: { type: String, required: [true, 'Project description is required'], trim: true },
    coverImage: { type: String, required: [true, 'A cover image is required'], trim: true },
    images: { type: [imageSchema], default: [] },
    beforeImage: { type: String, trim: true, default: '' },
    afterImage: { type: String, trim: true, default: '' },
    highlights: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.pre('validate', function setSlug(next) {
  if (!this.slug && this.title) this.slug = slugify(this.title);
  next();
});

projectSchema.index({ slug: 1 }, { unique: true });
projectSchema.index({ featured: 1, published: 1, order: 1 });

projectSchema.virtual('imageCount').get(function count() {
  return (this.images?.length || 0) + (this.coverImage ? 1 : 0);
});

projectSchema.set('toJSON', { virtuals: true });
projectSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Project', projectSchema);
