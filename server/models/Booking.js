import mongoose from 'mongoose';
import { BOOKING_STATUSES } from '../config/constants.js';

function timeToMinutes(t) {
  if (!t || typeof t !== 'string') return 0;
  const [h, m] = t.split(':').map((x) => parseInt(x, 10));
  return (h || 0) * 60 + (m || 0);
}

function sameDay(d1, d2) {
  const a = new Date(d1);
  const b = new Date(d2);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const bookingSchema = new mongoose.Schema(
  {
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, default: '' },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    duration: { type: Number, default: 0 },
    attendees: { type: Number, default: 1 },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'confirmed',
    },
    notes: { type: String, default: '' },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    cancelReason: { type: String, default: '' },
  },
  { timestamps: true }
);

bookingSchema.pre('save', async function (next) {
  const startA = timeToMinutes(this.startTime);
  const endA = timeToMinutes(this.endTime);
  if (endA <= startA) {
    return next(new Error('End time must be after start time.'));
  }
  this.duration = endA - startA;

  if (
    !this.isModified('date') &&
    !this.isModified('startTime') &&
    !this.isModified('endTime') &&
    !this.isModified('resource') &&
    !this.isModified('status')
  ) {
    return next();
  }

  if (this.status === 'cancelled') return next();

  const others = await this.constructor.find({
    resource: this.resource,
    status: { $nin: ['cancelled'] },
    _id: { $ne: this._id },
  });

  for (const b of others) {
    if (!sameDay(b.date, this.date)) continue;
    const startB = timeToMinutes(b.startTime);
    const endB = timeToMinutes(b.endTime);
    if (startA < endB && endA > startB) {
      return next(new Error('Resource already booked for this time slot.'));
    }
  }
  next();
});

export const Booking =
  mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
