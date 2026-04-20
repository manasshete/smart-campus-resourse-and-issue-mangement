import { Router } from 'express';
import {
  addLog,
  dashboard,
  listLogs,
  listStaff,
} from '../controllers/maintenanceController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roleCheck.js';

const r = Router();

r.use(authenticate, requireRoles('admin', 'maintenance'));

r.get('/logs', listLogs);
r.post('/logs', addLog);
r.get('/staff', listStaff);
r.get('/dashboard', dashboard);

export default r;
