const multer = require('multer');
const HttpError = require('../utils/httpError');

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new HttpError(400, 'Only JPG, PNG, WebP or AVIF images are supported'));
    }
    return cb(null, true);
  },
});

module.exports = upload;
