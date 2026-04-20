import { validationResult } from 'express-validator';
import { Booking } from '../models/Booking.js';
import { Resource } from '../models/Resource.js';
import { getPagination } from '../utils/pagination.js';
import { rangesOverlap, sameCalendarDay, timeToMinutes } from '../utils/timeOverlap.js';

async function resourcesAvailableInSlot({ type, status, building, date, startTime, endTime }) {
  const q = {};
  if (type) q.type = type;
  if (status) q.status = status;
  if (building) q.building = new RegExp(building, 'i');

  let resources = await Resource.find(q);
  if (!date || !startTime || !endTime) return resources;

  const reqStart = timeToMinutes(startTime);
  const reqEnd = timeToMinutes(endTime);
  const bookings = await Booking.find({
    status: { $nin: ['cancelled'] },
  }).populate('resource');

  const busyIds = new Set();
  for (const b of bookings) {
    if (!b.resource?._id) continue;
    if (!sameCalendarDay(b.date, new Date(date))) continue;
    const bs = timeToMinutes(b.startTime);
    const be = timeToMinutes(b.endTime);
    if (rangesOverlap(reqStart, reqEnd, bs, be)) {
      busyIds.add(b.resource._id.toString());
    }
  }

  return resources.filter((r) => !busyIds.has(r._id.toString()));
}

export async function listResources(req, res, next) {
  try {
    const { type, status, building, date, startTime, endTime } = req.query;
    const { page, limit, skip } = getPagination(req);

    let list = await resourcesAvailableInSlot({
      type,
      status,
      building,
      date,
      startTime,
      endTime,
    });

    const total = list.length;
    list = list.slice(skip, skip + limit);

    return res.json({
      success: true,
      data: list,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function getResource(req, res, next) {
  try {
    const resource = await Resource.findById(req.params.id).populate(
      'managedBy',
      'name email avatar'
    );
    if (!resource) return res.status(404).json({ success: false, error: 'Not found' });

    const bookings = await Booking.find({
      resource: resource._id,
      status: { $nin: ['cancelled'] },
    })
      .populate('bookedBy', 'name email avatar')
      .sort({ date: 1 });

    return res.json({
      success: true,
      data: { resource, bookings },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function createResource(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    const resource = await Resource.create(req.body);
    return res.status(201).json({
      success: true,
      data: resource,
      message: 'Resource created',
    });
  } catch (e) {
    next(e);
  }
}

export async function updateResource(req, res, next) {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!resource) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, data: resource, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}

export async function deleteResource(req, res, next) {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    return res.json({ success: true, data: null, message: 'Deleted' });
  } catch (e) {
    next(e);
  }
}

export async function resourceAvailability(req, res, next) {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, error: 'date query required' });
    }
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, error: 'Not found' });

    const bookings = await Booking.find({
      resource: resource._id,
      date: {
        $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(date).setHours(23, 59, 59, 999)),
      },
      status: { $nin: ['cancelled'] },
    }).sort({ startTime: 1 });

    const slots = bookings.map((b) => ({
      startTime: b.startTime,
      endTime: b.endTime,
      title: b.title,
      bookedBy: b.bookedBy,
    }));

    return res.json({
      success: true,
      data: { resource: resource._id, date, bookedSlots: slots },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}
