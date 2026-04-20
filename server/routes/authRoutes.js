import { Router } from 'express';
import { body } from 'express-validator';
import {
  login,
  logout,
  me,
  refreshToken,
  register,
  updateMyProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadAvatar } from '../middleware/upload.js';

const r = Router();

r.post(
  '/register',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 8 }),
    body('role')
      .optional()
      .isIn(['student', 'faculty', 'maintenance'])
      .withMessage('Role must be student, faculty, or maintenance'),
    body('institutionalId').optional(),
  ],
  register
);

r.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty(), body('role').optional()],
  login
);

r.post('/logout', logout);

r.post('/refresh-token', refreshToken);

r.get('/me', authenticate, me);

r.patch('/profile', authenticate, uploadAvatar.single('avatar'), updateMyProfile);

export default r;
