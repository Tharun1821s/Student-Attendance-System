import express from 'express';
import {
  createStudent,
  getMe,
  registerStaff,
  staffLogin,
  studentLogin,
} from '../controllers/authController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/student/login', studentLogin);
router.post('/staff/login', staffLogin);
router.post('/staff/register', registerStaff);
router.post('/students', protect, authorizeRoles('staff'), createStudent);
router.get('/me', protect, getMe);

export default router;
