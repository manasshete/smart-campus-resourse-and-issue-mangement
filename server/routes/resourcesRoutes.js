import { Router } from 'express';
import { body } from 'express-validator';
import {
  createResource,
  deleteResource,
  getResource,
  listResources,
  resourceAvailability,
  updateResource,
} from '../controllers/resourcesController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roleCheck.js';

const r = Router();

const admin = requireRoles('admin');

r.use(authenticate);

r.get('/', listResources);
r.get('/:id/availability', resourceAvailability);
r.get('/:id', getResource);

r.post(
  '/',
  authenticate,
  admin,
  [
    body('name').trim().notEmpty(),
    body('type').notEmpty(),
  ],
  createResource
);

r.put('/:id', authenticate, admin, updateResource);
r.delete('/:id', authenticate, admin, deleteResource);

export default r;
