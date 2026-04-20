import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';

const hasUrl = Boolean(process.env.CLOUDINARY_URL?.trim());
const hasTriple =
  Boolean(process.env.CLOUDINARY_CLOUD_NAME?.trim()) &&
  Boolean(process.env.CLOUDINARY_API_KEY?.trim()) &&
  Boolean(process.env.CLOUDINARY_API_SECRET?.trim());

if (!hasUrl && hasTriple) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function isCloudinaryConfigured() {
  const url = process.env.CLOUDINARY_URL?.trim();
  const name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  return Boolean(url || (name && key && secret));
}

/**
 * Upload a single image buffer to Cloudinary. Returns secure HTTPS URL.
 */
export function uploadBufferAsImage(buffer, options = {}) {
  const folder = options.folder || process.env.CLOUDINARY_ISSUES_FOLDER || 'scrims/issues';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        overwrite: false,
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result?.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export async function uploadIssuePhotos(files) {
  if (!files?.length) return [];
  if (!isCloudinaryConfigured()) {
    const e = new Error(
      'Cloudinary is not configured. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
    e.statusCode = 503;
    throw e;
  }

  const urls = [];
  for (const file of files) {
    if (!file.buffer?.length) continue;
    const url = await uploadBufferAsImage(file.buffer, {
      folder: process.env.CLOUDINARY_ISSUES_FOLDER || 'scrims/issues',
    });
    if (url) urls.push(url);
  }
  return urls;
}
