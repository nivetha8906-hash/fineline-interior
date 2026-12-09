const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: 'FineLine Interior', trim: true },
    tagline: { type: String, default: 'Inspired living. Inspired spaces.', trim: true },
    phone: { type: String, default: '+91 8489876311', trim: true },
    whatsapp: { type: String, default: '+918489876311', trim: true },
    email: { type: String, default: 'finelineinterior8@mail.com', lowercase: true, trim: true },
    instagram: {
      type: String,
      default: 'https://www.instagram.com/fine_line_interior?lqvp=YXphY2d5OHVldnY=',
      trim: true,
    },
    mapsLink: {
      type: String,
      default: 'https://maps.app.goo.gl/Kcn8Ae6Fk2HqKjv78?g_st=aw',
      trim: true,
    },
    address: { type: String, default: 'Ahmedabad, Gujarat, India', trim: true },
    workingHours: { type: String, default: 'Mon – Sat · 10:00 AM – 7:00 PM', trim: true },
    aboutShort: {
      type: String,
      default:
        'FineLine Interior designs calm, considered homes and workplaces — where natural materials, warm light and clean lines come together.',
      trim: true,
      maxlength: 600,
    },
    stats: {
      projectsDelivered: { type: Number, default: 180 },
      yearsExperience: { type: Number, default: 12 },
      happyClients: { type: Number, default: 150 },
      citiesServed: { type: Number, default: 9 },
    },
    socials: {
      facebook: { type: String, default: '', trim: true },
      pinterest: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      youtube: { type: String, default: '', trim: true },
    },
    // The single settings document is addressed by this fixed key.
    singleton: { type: String, default: 'site', unique: true, immutable: true },
  },
  { timestamps: true }
);

/** Returns the settings document, creating it with defaults on first read. */
settingsSchema.statics.getSingleton = async function getSingleton() {
  let settings = await this.findOne({ singleton: 'site' });
  if (!settings) settings = await this.create({ singleton: 'site' });
  return settings;
};

module.exports = mongoose.model('WebsiteSettings', settingsSchema);
