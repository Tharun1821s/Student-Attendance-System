import express from 'express';
import {
  getMyAttendance,
  getSubjectAttendance,
  markAttendance,
} from '../controllers/attendanceController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorizeRoles('staff'), markAttendance);
router.get('/subject/:subjectId', authorizeRoles('staff'), getSubjectAttendance);
router.get('/my', authorizeRoles('student'), getMyAttendance);

export default router;
