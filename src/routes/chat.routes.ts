import { Router } from 'express';
import * as chatController from '../controllers/chat.controller';
import { validate, chatMessageSchema, feedbackSchema } from '../middleware/validation';
import { aiLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', aiLimiter, validate(chatMessageSchema), chatController.sendMessage);
router.post('/stream', aiLimiter, validate(chatMessageSchema), chatController.streamMessage);
router.post('/feedback', validate(feedbackSchema), chatController.submitFeedback);

export default router;
