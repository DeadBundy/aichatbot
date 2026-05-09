import express from 'express';
import { getJournalByDate, saveJournal, getAllJournals } from '../controller/journal.controller.js';
import { protectRoute } from '../middleware/protectRoute.js';

const router = express.Router();

router.get('/all', protectRoute, getAllJournals);
router.get('/:date', protectRoute, getJournalByDate);
router.post('/save', protectRoute, saveJournal);

export default router;
