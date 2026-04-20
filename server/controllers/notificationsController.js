import { Notification } from '../models/Notification.js';
import { getPagination } from '../utils/pagination.js';

export async function listNotifications(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const q = { recipient: req.user.id };
    const [data, total] = await Promise.all([
      Notification.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(q),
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

export async function markRead(req, res, next) {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true },
      { new: true }
    );
    if (!n) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, data: n, message: 'Marked read' });
  } catch (e) {
    next(e);
  }
}

export async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany({ recipient: req.user.id }, { isRead: true });
    return res.json({ success: true, data: null, message: 'All read' });
  } catch (e) {
    next(e);
  }
}

export async function deleteNotification(req, res, next) {
  try {
    await Notification.deleteOne({ _id: req.params.id, recipient: req.user.id });
    return res.json({ success: true, data: null, message: 'Deleted' });
  } catch (e) {
    next(e);
  }
}
