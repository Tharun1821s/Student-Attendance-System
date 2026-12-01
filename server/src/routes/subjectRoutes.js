import express from 'express';
import {
  createSubject,
  getAllStudents,
  getSubjects,
  updateEnrollment,
} from '../controllers/subjectController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getSubjects);
router.get('/students', authorizeRoles('staff'), getAllStudents);
router.post('/', authorizeRoles('staff'), createSubject);
router.put('/:id/enroll', authorizeRoles('staff'), updateEnrollment);

export default router;
