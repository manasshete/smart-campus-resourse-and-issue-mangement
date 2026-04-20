import { Router } from 'express';
import { body } from 'express-validator';
import {
  cancelBooking,
  createBooking,
  getBooking,
  listBookings,
  myBookings,
  updateBooking,
} from '../controllers/bookingsController.js';
import { authenticate } from '../middleware/auth.js';

const r = Router();

r.use(authenticate);

r.get('/my', myBookings);
r.get('/', listBookings);
r.get('/:id', getBooking);

r.post(
  '/',
  [
    body('resource').notEmpty(),
    body('date').notEmpty(),
    body('startTime').notEmpty(),
    body('endTime').notEmpty(),
    body('title').optional(),
    body('notes').optional(),
    body('attendees').optional().isInt(),
  ],
  createBooking
);

r.put('/:id', updateBooking);
r.delete('/:id', cancelBooking);

export default r;
