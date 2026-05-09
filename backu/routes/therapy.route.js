import express from 'express';
import { chatAssistant, resetAssistantSession, synthesizeVoice } from '../controller/therapy.controller.js';

const router = express.Router();

router.post('/chat', chatAssistant);
router.post('/reset', resetAssistantSession);
router.post('/voice', synthesizeVoice);

export default router;
