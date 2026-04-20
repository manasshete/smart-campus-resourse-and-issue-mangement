import { Booking } from '../models/Booking.js';
import { Issue } from '../models/Issue.js';

function timeAgo(iso) {
  const sec = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (sec < 60) return `${sec}s ago`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} d ago`;
}

export async function recentActivity(req, res, next) {
  try {
    const [issues, bookings] = await Promise.all([
      Issue.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('reportedBy', 'name avatar')
        .populate('resource', 'name building')
        .populate('assignedTo', 'name'),
      Booking.find()
        .sort({ updatedAt: -1 })
        .limit(8)
        .populate('bookedBy', 'name avatar role')
        .populate('resource', 'name building')
        .populate('cancelledBy', 'name'),
    ]);

    const events = [];

    for (const i of issues) {
      const u = i.reportedBy;
      const border =
        i.priority === 'critical'
          ? 'critical'
          : i.status === 'resolved'
            ? 'resolved'
            : i.status === 'assigned'
              ? 'assigned'
              : 'default';
      events.push({
        id: `issue-${i._id}-c`,
        type: 'issue',
        border,
        at: i.createdAt,
        label: `${u?.name || 'Someone'} reported ${i.priority} issue`,
        detail: i.resource?.name || i.title,
        meta: timeAgo(i.createdAt),
      });
    }

    for (const b of bookings) {
      if (b.status === 'cancelled' && b.cancelReason) {
        events.push({
          id: `booking-${b._id}-x`,
          type: 'booking_cancel',
          border: 'booking',
          at: b.updatedAt || b.createdAt,
          label: `Booking cancelled for ${b.resource?.name || 'resource'}`,
          detail: b.bookedBy?.name || '',
          meta: timeAgo(b.updatedAt || b.createdAt),
        });
      } else if (b.status !== 'cancelled') {
        events.push({
          id: `booking-${b._id}-n`,
          type: 'booking',
          border: 'booking',
          at: b.createdAt,
          label: `${b.bookedBy?.name || 'User'} booked ${b.resource?.name || ''}`,
          detail: b.title || '',
          meta: timeAgo(b.createdAt),
        });
      }
    }

    events.sort((a, b) => new Date(b.at) - new Date(a.at));

    return res.json({
      success: true,
      data: events.slice(0, 10),
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}
