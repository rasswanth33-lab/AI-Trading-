import { Router } from 'express';
import {
  addJournalEntry,
  getDashboard,
  getHealth,
  login,
  refreshSignals,
  saveTrade,
  signup,
} from '../controllers/marketController.js';

const router = Router();

router.get('/health', getHealth);
router.get('/dashboard', getDashboard);
router.get('/signals/refresh', refreshSignals);
router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.post('/trades', saveTrade);
router.post('/journal', addJournalEntry);

export default router;
