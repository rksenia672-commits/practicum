import { Router } from 'express';
import {
  getLessons, getLessonById, createLesson, updateLesson, deleteLesson,
  updateLessonStatus, getDailyStats
} from '../controllers/lessonsController.js';

const router = Router();
router.get('/', getLessons);
router.get('/stats/daily', getDailyStats);
router.get('/:id', getLessonById);
router.post('/', createLesson);
router.put('/:id', updateLesson);
router.patch('/:id/status', updateLessonStatus);
router.delete('/:id', deleteLesson);
export default router;
