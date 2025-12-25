import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';

const router = Router();

router.get('/overview', analyticsController.getOverview);
router.get('/subjects/:subjectId', analyticsController.getSubjectAnalytics);

export default router;
