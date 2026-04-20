import { Router } from 'express';
import { body } from 'express-validator';
import {
  assignIssue,
  createIssue,
  deleteIssue,
  getIssue,
  listIssues,
  resolveIssue,
  updateIssue,
} from '../controllers/issuesController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roleCheck.js';
import { upload } from '../middleware/upload.js';

const r = Router();

r.use(authenticate);

r.get('/', listIssues);

r.get('/:id', getIssue);

r.post(
  '/',
  upload.array('photos', 5),
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('resource').notEmpty(),
    body('category').notEmpty(),
    body('priority').optional(),
  ],
  createIssue
);

r.put('/:id', updateIssue);

r.delete('/:id', requireRoles('admin'), deleteIssue);

r.put(
  '/:id/assign',
  requireRoles('admin'),
  [body('assignedTo').notEmpty()],
  assignIssue
);

r.put(
  '/:id/resolve',
  requireRoles('admin', 'maintenance'),
  [body('resolutionNotes').optional()],
  resolveIssue
);

export default r;
