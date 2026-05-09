import express from 'express';
import { sendReminder } from '../controller/notification.controller.js';
import { protectRoute } from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/send-whatsapp', protectRoute, sendReminder);

export default router;
