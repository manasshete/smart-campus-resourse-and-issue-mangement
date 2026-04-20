import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import { Booking } from '../models/Booking.js';
import { Issue } from '../models/Issue.js';
import { User } from '../models/User.js';
import { getPagination } from '../utils/pagination.js';
import { sendNotification } from '../utils/sendNotification.js';
import { ROLES } from '../config/constants.js';

function startOfToday() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}

export const createUserValidators = [
  body('name').trim().notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(ROLES),
  body('institutionalId').optional().trim(),
  body('department').optional().trim(),
];

export async function listUsers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const { role, search, isActive } = req.query;
    const q = {};
    if (role && ROLES.includes(role)) q.role = role;
    if (search) {
      q.$or = [
        { name: new RegExp(String(search).trim(), 'i') },
        { email: new RegExp(String(search).trim(), 'i') },
      ];
    }
    if (isActive === 'true') q.isActive = true;
    else if (isActive === 'false') q.isActive = false;

    const [data, total] = await Promise.all([
      User.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(q),
    ]);

    return res.json({
      success: true,
      data,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function getUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });

    const [bookingCount, issueCount] = await Promise.all([
      Booking.countDocuments({ bookedBy: user._id }),
      Issue.countDocuments({ reportedBy: user._id }),
    ]);

    const safe = user.toObject();
    delete safe.password;
    return res.json({
      success: true,
      data: {
        ...safe,
        bookingCount,
        issueCount,
      },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function createUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: 'Validation failed', details: errors.array() });
    }
    const { name, password, role, institutionalId, department } = req.body;
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email,
      password: hashed,
      role,
      institutionalId: institutionalId || '',
      department: department || '',
    });

    const safe = user.toObject();
    delete safe.password;
    return res.status(201).json({ success: true, data: safe, message: 'Created' });
  } catch (e) {
    next(e);
  }
}

export async function updateUser(req, res, next) {
  try {
    const actorId = String(req.user.id);
    const targetId = String(req.params.id);
    if (actorId === targetId && req.body.role != null) {
      return res.status(400).json({
        success: false,
        error: 'Cannot change your own role via this endpoint.',
      });
    }

    const updates = {};
    if (typeof req.body.name === 'string') updates.name = req.body.name.trim();
    if (typeof req.body.email === 'string') updates.email = req.body.email.trim().toLowerCase();
    if (typeof req.body.role === 'string') {
      if (actorId === targetId) {
        return res.status(400).json({ success: false, error: 'Cannot change your own role.' });
      }
      if (!ROLES.includes(req.body.role)) {
        return res.status(400).json({ success: false, error: 'Invalid role' });
      }
      updates.role = req.body.role;
    }
    if (typeof req.body.department === 'string') updates.department = req.body.department.trim();
    if (typeof req.body.institutionalId === 'string') updates.institutionalId = req.body.institutionalId.trim();
    if (typeof req.body.isActive === 'boolean') {
      if (actorId === targetId && req.body.isActive === false) {
        return res.status(400).json({
          success: false,
          error: 'Cannot deactivate your own account.',
        });
      }
      updates.isActive = req.body.isActive;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });
    const safe = user.toObject();
    delete safe.password;
    return res.json({ success: true, data: safe, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const actorId = String(req.user.id);
    const targetId = String(req.params.id);
    const { role } = req.body;
    if (!role || !ROLES.includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }
    if (actorId === targetId) {
      return res.status(400).json({ success: false, error: 'Cannot change your own role.' });
    }
    const user = await User.findByIdAndUpdate(
      targetId,
      { role },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });
    const safe = user.toObject();
    delete safe.password;
    return res.json({ success: true, data: safe, message: 'Role updated' });
  } catch (e) {
    next(e);
  }
}

export async function toggleUserStatus(req, res, next) {
  try {
    const actorId = String(req.user.id);
    const targetId = String(req.params.id);

    const user = await User.findById(targetId);
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });

    const nextActive = !user.isActive;
    if (!nextActive && actorId === targetId) {
      return res.status(400).json({
        success: false,
        error: 'Cannot deactivate your own account.',
      });
    }

    if (!nextActive) {
      const today = startOfToday();
      await Booking.updateMany(
        {
          bookedBy: user._id,
          date: { $gte: today },
          status: { $in: ['pending', 'confirmed'] },
        },
        {
          $set: {
            status: 'cancelled',
            cancelReason: 'Account deactivated',
            cancelledBy: actorId,
          },
        }
      );

      const bookings = await Booking.find({
        bookedBy: user._id,
        date: { $gte: today },
        status: 'cancelled',
      }).limit(50);

      for (const b of bookings) {
        await sendNotification({
          recipient: user._id,
          type: 'booking_cancelled',
          title: 'Booking cancelled',
          message: `Your booking was cancelled because your account was deactivated.`,
          relatedId: b._id,
          relatedModel: 'Booking',
        }).catch(() => {});
      }
    }

    user.isActive = nextActive;
    await user.save();
    const safe = user.toObject();
    delete safe.password;
    return res.json({ success: true, data: safe, message: 'Status toggled' });
  } catch (e) {
    next(e);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const targetId = req.params.id;
    const actorId = String(req.user.id);
    if (actorId === String(targetId)) {
      return res.status(400).json({ success: false, error: 'Cannot delete your own account.' });
    }

    const bookingCount = await Booking.countDocuments({ bookedBy: targetId });
    const issueCount = await Issue.countDocuments({
      $or: [{ reportedBy: targetId }, { assignedTo: targetId }],
    });

    if (bookingCount > 0 || issueCount > 0) {
      const user = await User.findByIdAndUpdate(
        targetId,
        { isActive: false },
        { new: true }
      );
      if (!user) return res.status(404).json({ success: false, error: 'Not found' });
      return res.json({
        success: true,
        data: user,
        message: 'User had related records — account deactivated instead of removed.',
        softDeleted: true,
      });
    }

    await User.findByIdAndDelete(targetId);
    return res.json({ success: true, message: 'User removed' });
  } catch (e) {
    next(e);
  }
}

export async function userRecentActivity(req, res, next) {
  try {
    const id = req.params.id;
    const [bookings, issues] = await Promise.all([
      Booking.find({ bookedBy: id })
        .sort({ createdAt: -1 })
        .limit(3)
        .populate('resource', 'name building type'),
      Issue.find({ reportedBy: id })
        .sort({ createdAt: -1 })
        .limit(3)
        .populate('resource', 'name building'),
    ]);
    return res.json({ success: true, data: { bookings, issues }, message: 'OK' });
  } catch (e) {
    next(e);
  }
}
