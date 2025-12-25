import { Router } from 'express';
import * as profileController from '../controllers/profile.controller';
import { validate, preferencesSchema } from '../middleware/validation';

const router = Router();

router.get('/', profileController.getProfile);
router.patch('/preferences', validate(preferencesSchema), profileController.updatePreferences);
router.get('/subjects', profileController.getUserSubjects);
router.get('/subjects/:subjectId', profileController.getSubjectDetails);

export default router;
