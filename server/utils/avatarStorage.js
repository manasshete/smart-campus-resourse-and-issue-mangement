import fs from 'fs/promises';
import path from 'path';

const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export function extFromImageMime(mime) {
  if (!mime) return '.jpg';
  return MIME_EXT[mime.toLowerCase()] || '.jpg';
}

/**
 * Save avatar to local disk. Returns public path e.g. /uploads/avatars/abc.jpg
 */
export async function saveAvatarToDisk(buffer, userId, mime) {
  const base = process.env.UPLOAD_PATH || 'uploads';
  const dir = path.join(process.cwd(), base, 'avatars');
  await fs.mkdir(dir, { recursive: true });
  const ext = extFromImageMime(mime);
  const name = `${String(userId)}-${Date.now()}${ext}`;
  await fs.writeFile(path.join(dir, name), buffer);
  return `/uploads/avatars/${name}`;
}
