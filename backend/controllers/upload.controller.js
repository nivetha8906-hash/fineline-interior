const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { storeImage } = require('../utils/storage');

/**
 * POST /api/uploads  (protected, multipart/form-data, field name: "images")
 * Accepts up to 10 images and returns their stored URLs. Cloudinary is used
 * when configured, otherwise files are served from /uploads.
 */
const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) throw new HttpError(400, 'Please choose at least one image');

  const urls = await Promise.all(files.map((file) => storeImage(file)));

  res.status(201).json({
    success: true,
    message: `${urls.length} image${urls.length > 1 ? 's' : ''} uploaded`,
    data: urls.map((url) => ({ url })),
  });
});

module.exports = { uploadImages };
