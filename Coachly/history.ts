import { Router } from 'express';
import * as db from '../services/dbService';

export const historyRouter = Router();

historyRouter.get('/', async (req, res) => {
  try {
    const history = await db.getInterviewHistory(20);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});
