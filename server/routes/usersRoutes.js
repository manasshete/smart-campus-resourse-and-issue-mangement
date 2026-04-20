import { Router } from 'express';
import {
  changeRole,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from '../controllers/usersController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roleCheck.js';

const r = Router();

r.use(authenticate, requireRoles('admin'));

r.get('/', listUsers);
r.get('/:id', getUser);
r.put('/:id', updateUser);
r.delete('/:id', deleteUser);
r.put('/:id/role', changeRole);

export default r;
