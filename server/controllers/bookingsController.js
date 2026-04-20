import { validationResult } from 'express-validator';
import { Booking } from '../models/Booking.js';
import { sendNotification } from '../utils/sendNotification.js';
import { getPagination } from '../utils/pagination.js';

function bookingScope(role, userId) {
  if (role === 'admin' || role === 'maintenance') return {};
  return { bookedBy: userId };
}

export async function listBookings(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const q = { ...bookingScope(req.user.role, req.user.id) };
    const [data, total] = await Promise.all([
      Booking.find(q)
        .populate('resource')
        .populate('bookedBy', 'name email avatar')
        .sort({ date: -1 })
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

export async function getBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('resource')
      .populate('bookedBy', 'name email avatar');
    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'maintenance' &&
      booking.bookedBy._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    return res.json({ success: true, data: booking, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function createBooking(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    const booking = await Booking.create({
      ...req.body,
      bookedBy: req.user.id,
      status: req.body.status || 'confirmed',
    });
    await booking.populate('resource');
    await booking.populate('bookedBy', 'name email');

    await sendNotification({
      recipient: req.user.id,
      type: 'booking_confirmed',
      title: 'Booking confirmed',
      message: `Your booking for ${booking.resource?.name || 'resource'} is confirmed.`,
      relatedId: booking._id,
      relatedModel: 'Booking',
    });

    return res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created',
    });
  } catch (e) {
    next(e);
  }
}

export async function updateBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });
    if (
      req.user.role !== 'admin' &&
      booking.bookedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    Object.assign(booking, req.body);
    await booking.save();
    await booking.populate('resource');
    return res.json({ success: true, data: booking, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });
    if (
      req.user.role !== 'admin' &&
      booking.bookedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    booking.status = 'cancelled';
    booking.cancelledBy = req.user.id;
    booking.cancelReason = req.body?.reason || '';
    await booking.save();

    await sendNotification({
      recipient: booking.bookedBy,
      type: 'booking_cancelled',
      title: 'Booking cancelled',
      message: 'A booking has been cancelled.',
      relatedId: booking._id,
      relatedModel: 'Booking',
    });

    return res.json({ success: true, data: booking, message: 'Cancelled' });
  } catch (e) {
    next(e);
  }
}

export async function myBookings(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const q = { bookedBy: req.user.id };
    const [data, total] = await Promise.all([
      Booking.find(q)
        .populate('resource')
        .sort({ date: -1 })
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
