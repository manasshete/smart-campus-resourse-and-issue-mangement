import { validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { getPagination } from '../utils/pagination.js';

export async function listUsers(req, res, next) {
  try {
    const { role, search } = req.query;
    const { page, limit, skip } = getPagination(req);
    const q = { isActive: true };
    if (role) q.role = role;
    if (search) {
      q.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }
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
    return res.json({ success: true, data: user, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function updateUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    const updates = { ...req.body };
    delete updates.password;
    delete updates.role;
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, data: user, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, data: user, message: 'User deactivated' });
  } catch (e) {
    next(e);
  }
}

export async function changeRole(req, res, next) {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, data: user, message: 'Role updated' });
  } catch (e) {
    next(e);
  }
}
