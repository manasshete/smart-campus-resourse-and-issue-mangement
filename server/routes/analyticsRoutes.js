import { Router } from 'express';
import {
  bookingTrends,
  issueFrequency,
  overview,
  resolutionTime,
  resourceUtilization,
} from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roleCheck.js';

const r = Router();

r.use(authenticate);

r.get('/overview', overview);
r.get('/resource-utilization', resourceUtilization);

r.use(requireRoles('admin'));

r.get('/issue-frequency', issueFrequency);
r.get('/resolution-time', resolutionTime);
r.get('/booking-trends', bookingTrends);

export default r;
