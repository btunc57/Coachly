import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { interviewRouter } from './routes/interview';
import { historyRouter } from './routes/history';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (curl, Postman, Railway healthcheck)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      callback(new Error(`CORS: ${origin} not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json());

app.use('/api/interviews', interviewRouter);
app.use('/api/history', historyRouter);

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`🚀 Coachly backend running on port ${PORT}`);
});
