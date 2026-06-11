import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRouter from './routes/auth';
import jobsRouter from './routes/jobs';
import { migrate } from './db/migrate';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3002', 10);
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5174';

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

app.use(authRouter);
app.use('/api', jobsRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

async function start() {
  await migrate();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
