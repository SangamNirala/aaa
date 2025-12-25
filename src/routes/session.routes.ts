import { Router } from 'express';
import * as sessionController from '../controllers/session.controller';

const router = Router();

router.post('/', sessionController.createSession);
router.get('/', sessionController.getUserSessions);
router.get('/:sessionId', sessionController.getSession);
router.get('/:sessionId/messages', sessionController.getSessionMessages);
router.post('/:sessionId/pause', sessionController.pauseSession);
router.post('/:sessionId/resume', sessionController.resumeSession);
router.post('/:sessionId/end', sessionController.endSession);

export default router;
