import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
import { User } from '../models/User.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/generateToken.js';
import { saveAvatarToDisk } from '../utils/avatarStorage.js';
import {
  isCloudinaryConfigured,
  uploadBufferAsImage,
} from '../utils/cloudinaryUpload.js';

const REFRESH_COOKIE = 'refreshToken';

function cookieOpts() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

const ROLE_MAP = {
  student: 'student',
  faculty: 'faculty',
  staff: 'maintenance',
  maintenance: 'maintenance',
  admin: 'admin',
};

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    const { name, password, role, institutionalId } = req.body;
    const email = normalizeEmail(req.body.email);

    const signupRoles = ['student', 'faculty', 'maintenance'];
    let assignedRole = 'student';
    if (role != null && role !== '') {
      if (!signupRoles.includes(role)) {
        return res.status(403).json({
          success: false,
          error:
            'Self-registration is available for student, faculty, and staff (maintenance) accounts only.',
        });
      }
      assignedRole = role;
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: assignedRole,
      institutionalId: institutionalId || '',
    });
    const safe = user.toObject();
    delete safe.password;
    return res.status(201).json({
      success: true,
      data: safe,
      message: 'Registration successful',
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    const { password, role: uiRole } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ success: false, error: 'Password is required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
      const hint =
        process.env.NODE_ENV !== 'production'
          ? ' Run npm run seed in server/ if you have no users, and use README seed emails/passwords.'
          : '';
      return res.status(401).json({
        success: false,
        error: `Invalid email or password.${hint}`,
      });
    }

    if (!user.password) {
      console.error(`User ${email} exists but password hash missing (wrong DB or incomplete profile).`);
      return res.status(500).json({
        success: false,
        error:
          'Account password is missing on the server. Seed the database or recreate the user with a password.',
      });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      const hint =
        process.env.NODE_ENV !== 'production'
          ? ' Check spelling and match the README seed password for that account.'
          : '';
      return res.status(401).json({
        success: false,
        error: `Invalid email or password.${hint}`,
      });
    }
    if (uiRole) {
      const expected = ROLE_MAP[uiRole.toLowerCase()] || uiRole;
      if (user.role !== expected) {
        return res.status(403).json({
          success: false,
          error: 'Selected role does not match account role',
        });
      }
    }
    const payload = { id: user._id.toString(), role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOpts());
    const safe = user.toObject();
    delete safe.password;
    return res.json({
      success: true,
      data: {
        user: safe,
        accessToken,
      },
      message: 'Logged in',
    });
  } catch (e) {
    next(e);
  }
}

export async function logout(_req, res) {
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
  return res.json({ success: true, data: null, message: 'Logged out' });
}

export async function refreshToken(req, res, next) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) {
      return res.status(401).json({ success: false, error: 'No refresh token' });
    }
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }
    const payload = { id: user._id.toString(), role: user.role };
    const accessToken = generateAccessToken(payload);
    return res.json({
      success: true,
      data: { accessToken },
      message: 'Token refreshed',
    });
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid refresh token' });
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.json({ success: true, data: user, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const { name, department, institutionalId, removeAvatar } = req.body ?? {};
    const updates = {};

    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim();
    }
    if (typeof department === 'string') {
      updates.department = department.trim();
    }
    if (typeof institutionalId === 'string') {
      updates.institutionalId = institutionalId.trim();
    }

    const clearAvatar =
      removeAvatar === 'true' ||
      removeAvatar === true ||
      removeAvatar === '1';

    if (clearAvatar) {
      updates.avatar = '';
    } else if (req.file?.buffer?.length) {
      let avatarUrl;
      if (isCloudinaryConfigured()) {
        avatarUrl = await uploadBufferAsImage(req.file.buffer, {
          folder: process.env.CLOUDINARY_AVATARS_FOLDER || 'scrims/avatars',
        });
      } else {
        avatarUrl = await saveAvatarToDisk(req.file.buffer, userId, req.file.mimetype);
      }
      if (avatarUrl) updates.avatar = avatarUrl;
    }

    if (Object.keys(updates).length === 0) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ success: false, error: 'User not found' });
      return res.json({ success: true, data: user, message: 'No changes' });
    }

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    return res.json({ success: true, data: user, message: 'Profile updated' });
  } catch (e) {
    next(e);
  }
}
