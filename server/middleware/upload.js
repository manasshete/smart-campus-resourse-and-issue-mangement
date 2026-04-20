import multer from 'multer';

function imageFileFilter(_req, file, cb) {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
    return;
  }
  const err = new Error('Only image files are allowed (JPEG, PNG, WebP, GIF, etc.).');
  err.statusCode = 400;
  cb(err);
}

/** Memory storage — buffers are uploaded to Cloudinary in controllers. */
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { files: 10, fileSize: 10 * 1024 * 1024 },
  fileFilter: imageFileFilter,
});

/** Single profile image, 5 MB max. */
export const uploadAvatar = multer({
  storage,
  limits: { files: 1, fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFileFilter,
});
