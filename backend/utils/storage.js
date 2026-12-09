const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const safeExtension = (originalname = '') => {
  const ext = path.extname(originalname).toLowerCase();
  return ['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext) ? ext : '.jpg';
};

const uploadToCloudinary = (buffer, originalname) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'fineline-interior',
        resource_type: 'image',
        public_id: `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

/**
 * Persists an uploaded image and returns a URL.
 * Cloudinary is used when credentials exist, otherwise the file is written to
 * backend/uploads and served statically — so local development needs no account.
 */
const storeImage = async (file) => {
  if (isCloudinaryConfigured) {
    return uploadToCloudinary(file.buffer, file.originalname);
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExtension(
    file.originalname
  )}`;
  await fs.writeFile(path.join(UPLOAD_DIR, filename), file.buffer);
  return `/uploads/${filename}`;
};

const deleteLocalImage = async (url) => {
  if (!url || !url.startsWith('/uploads/')) return;
  try {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(url)));
  } catch {
    /* file already gone — nothing to do */
  }
};

/** Best-effort cleanup used when a document is deleted. */
const deleteImage = async (url) => {
  if (!url) return;
  if (url.startsWith('/uploads/')) return deleteLocalImage(url);
  if (isCloudinaryConfigured && url.includes('res.cloudinary.com')) {
    const match = url.match(/\/(?:image|video)\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z]+)?$/i);
    if (match) {
      try {
        await cloudinary.uploader.destroy(match[1]);
      } catch {
        /* non-critical */
      }
    }
  }
};

module.exports = { storeImage, deleteImage, UPLOAD_DIR };
