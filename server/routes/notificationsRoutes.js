import { Router } from 'express';
import {
  deleteNotification,
  listNotifications,
  markAllRead,
  markRead,
} from '../controllers/notificationsController.js';
import { authenticate } from '../middleware/auth.js';

const r = Router();

r.use(authenticate);

r.get('/', listNotifications);
r.put('/read-all', markAllRead);
r.put('/:id/read', markRead);
r.delete('/:id', deleteNotification);

export default r;
