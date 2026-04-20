import { Parser } from 'json2csv';
import { Booking } from '../models/Booking.js';
import { User } from '../models/User.js';
import { Resource } from '../models/Resource.js';
import { getPagination } from '../utils/pagination.js';
import { sendNotification } from '../utils/sendNotification.js';

function bookingListQuery(req) {
  const { status, resourceId, userId, date, dateFrom, dateTo } = req.query;
  const q = {};
  if (status) q.status = status;
  if (resourceId) q.resource = resourceId;
  if (userId) q.bookedBy = userId;

  const dParse = (s) => {
    const x = new Date(s);
    x.setHours(0, 0, 0, 0);
    return x;
  };

  if (date) {
    const day = dParse(date);
    const end = new Date(day);
    end.setHours(23, 59, 59, 999);
    q.date = { $gte: day, $lte: end };
  }
  if (dateFrom || dateTo) {
    q.date = q.date || {};
    if (dateFrom) q.date.$gte = dParse(dateFrom);
    if (dateTo) {
      const end = dParse(dateTo);
      end.setHours(23, 59, 59, 999);
      q.date.$lte = end;
    }
  }

  return q;
}

export async function listBookings(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const q = bookingListQuery(req);

    const [data, total] = await Promise.all([
      Booking.find(q)
        .populate('resource', 'name type building capacity')
        .populate('bookedBy', 'name email role avatar department')
        .sort({ date: -1, startTime: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(q),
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

export async function updateBooking(req, res, next) {
  try {
    const { status, notes } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (typeof notes === 'string') updates.notes = notes;

    const booking = await Booking.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('resource', 'name')
      .populate('bookedBy', 'name email');

    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });

    if (booking.bookedBy && updates.status === 'cancelled') {
      await sendNotification({
        recipient: booking.bookedBy._id,
        type: 'booking_cancelled',
        title: 'Booking cancelled',
        message: `Your booking for ${booking.resource?.name || 'a resource'} was cancelled by an administrator.`,
        relatedId: booking._id,
        relatedModel: 'Booking',
      }).catch(() => {});
    }

    return res.json({ success: true, data: booking, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}

export async function deleteBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id).populate('bookedBy');
    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });

    await Booking.findByIdAndDelete(req.params.id);

    if (booking.bookedBy) {
      await sendNotification({
        recipient: booking.bookedBy._id,
        type: 'booking_cancelled',
        title: 'Booking removed',
        message: 'An administrator removed one of your bookings.',
        relatedId: booking._id,
        relatedModel: 'Booking',
      }).catch(() => {});
    }

    return res.json({ success: true, message: 'Booking deleted' });
  } catch (e) {
    next(e);
  }
}

export async function exportBookings(req, res, next) {
  try {
    const q = bookingListQuery(req);
    const bookings = await Booking.find(q)
      .populate('resource', 'name type building')
      .populate('bookedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(5000);

    const rows = bookings.map((b) => ({
      bookingId: String(b._id),
      resource: b.resource?.name || '',
      resourceType: b.resource?.type || '',
      user: b.bookedBy?.name || '',
      userEmail: b.bookedBy?.email || '',
      date: b.date ? new Date(b.date).toISOString().slice(0, 10) : '',
      startTime: b.startTime,
      endTime: b.endTime,
      durationMinutes: b.duration ?? '',
      status: b.status,
      createdAt: b.createdAt?.toISOString?.() || '',
    }));

    const fields = [
      'bookingId',
      'resource',
      'user',
      'date',
      'startTime',
      'endTime',
      'durationMinutes',
      'status',
      'createdAt',
    ];
    const parser = new Parser({ fields });
    const csv = parser.parse(rows.length ? rows : [{}]);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="scrims-bookings.csv"');
    return res.send(csv);
  } catch (e) {
    next(e);
  }
}
