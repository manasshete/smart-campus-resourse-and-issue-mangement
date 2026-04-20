import { Booking } from '../models/Booking.js';
import { Issue } from '../models/Issue.js';
import { MaintenanceLog } from '../models/MaintenanceLog.js';
import { Notification } from '../models/Notification.js';
import { Resource } from '../models/Resource.js';
import { User } from '../models/User.js';
import { consumeResetToken, mintResetToken } from '../utils/adminResetTokens.js';

export async function exportDatabase(req, res, next) {
  try {
    const users = await User.find().select('-password').lean();
    const resources = await Resource.find().lean();
    const bookings = await Booking.find().lean();
    const issues = await Issue.find().lean();
    return res.json({
      success: true,
      data: { exportedAt: new Date().toISOString(), users, resources, bookings, issues },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function clearResolvedIssues(req, res, next) {
  try {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);

    const old = await Issue.find({
      status: { $in: ['resolved', 'closed'] },
      $or: [{ resolvedAt: { $lt: cutoff } }, { resolvedAt: null, updatedAt: { $lt: cutoff } }],
    }).select('_id');

    const ids = old.map((x) => x._id);
    await MaintenanceLog.deleteMany({ issue: { $in: ids } });
    const result = await Issue.deleteMany({ _id: { $in: ids } });

    return res.json({
      success: true,
      deleted: result.deletedCount,
      message: `Removed ${result.deletedCount} old resolved/closed issues.`,
    });
  } catch (e) {
    next(e);
  }
}

export async function issueResetToken(req, res, next) {
  try {
    const token = mintResetToken();
    return res.json({
      success: true,
      data: { confirmToken: token, expiresInMinutes: 5 },
      message: 'Use this token within 5 minutes.',
    });
  } catch (e) {
    next(e);
  }
}

export async function resetSystem(req, res, next) {
  try {
    const { confirmToken, phrase } = req.body || {};
    if (phrase !== 'CONFIRM RESET') {
      return res.status(400).json({ success: false, error: 'Confirmation phrase mismatch.' });
    }
    if (!consumeResetToken(confirmToken)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired confirmation token. Request a new token first.',
      });
    }

    await Booking.deleteMany({});
    await MaintenanceLog.deleteMany({});
    await Issue.deleteMany({});
    await Notification.deleteMany({});

    return res.json({
      success: true,
      message: 'All bookings and issues cleared. Maintenance logs and notifications cleared.',
    });
  } catch (e) {
    next(e);
  }
}
