const WebsiteSettings = require('../models/WebsiteSettings');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/settings  (public)
const getSettings = asyncHandler(async (_req, res) => {
  const settings = await WebsiteSettings.getSingleton();
  res.json({ success: true, data: settings });
});

// PUT /api/settings  (protected)
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await WebsiteSettings.getSingleton();
  const body = req.body || {};

  const textFields = [
    'companyName',
    'tagline',
    'phone',
    'whatsapp',
    'email',
    'instagram',
    'mapsLink',
    'address',
    'workingHours',
    'aboutShort',
  ];
  textFields.forEach((field) => {
    if (body[field] !== undefined) settings[field] = String(body[field] ?? '').trim();
  });

  if (body.stats && typeof body.stats === 'object') {
    ['projectsDelivered', 'yearsExperience', 'happyClients', 'citiesServed'].forEach((key) => {
      if (body.stats[key] !== undefined) {
        settings.stats[key] = Math.max(0, Number(body.stats[key]) || 0);
      }
    });
  }

  if (body.socials && typeof body.socials === 'object') {
    ['facebook', 'pinterest', 'linkedin', 'youtube'].forEach((key) => {
      if (body.socials[key] !== undefined) settings.socials[key] = String(body.socials[key] ?? '').trim();
    });
  }

  if (body.email !== undefined) settings.email = settings.email.toLowerCase();

  await settings.save();
  res.json({ success: true, message: 'Website settings saved', data: settings });
});

module.exports = { getSettings, updateSettings };
