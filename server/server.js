import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/authRoutes.js';
import bookingsRoutes from './routes/bookingsRoutes.js';
import issuesRoutes from './routes/issuesRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import notificationsRoutes from './routes/notificationsRoutes.js';
import resourcesRoutes from './routes/resourcesRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import { isCloudinaryConfigured } from './utils/cloudinaryUpload.js';

dotenv.config();

function requireEnv(name) {
  const v = process.env[name];
  if (!v || !String(v).trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

try {
  requireEnv('JWT_SECRET');
  requireEnv('JWT_REFRESH_SECRET');
  requireEnv('MONGO_URI');
} catch (e) {
  console.error(e.message);
  console.error('Copy server/.env.example to server/.env and set values.');
  process.exit(1);
}

if (!isCloudinaryConfigured()) {
  console.warn(
    '[SCRIMS] Cloudinary is not configured (CLOUDINARY_URL or CLOUD_*). Issue photo uploads will return 503 until set.'
  );
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
/** Comma-separated origins (e.g. http://localhost:5173,http://127.0.0.1:5173) for cookies + CORS. */
const allowedOrigins = clientUrl
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin:
      allowedOrigins.length <= 1
        ? allowedOrigins[0] ?? true
        : allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const uploadDir = path.join(process.cwd(), process.env.UPLOAD_PATH || 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { ok: true }, message: 'SCRIMS API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/resources', resourcesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/issues', issuesRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`SCRIMS server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
