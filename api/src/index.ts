import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import authRouter from './routes/auth.js';
import lawyersRouter from './routes/lawyers.js';
import appointmentsRouter from './routes/appointments.js';
import casesRouter from './routes/cases.js';
import uploadRouter from './routes/upload.js';
import adminRouter from './routes/admin.js';

console.log('[SERVER] Starting...');
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('[SERVER] Initializing database...');
initDb();
console.log('[SERVER] Database initialized');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/lawyers', lawyersRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/cases', casesRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/admin', adminRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[API Error]', err);
  res.status(err.status || 500).json({ error: err.message || '服务器内部错误' });
});

try {
  app.listen(PORT, () => {
    console.log(`[SERVER] Legal API server listening on port ${PORT}`);
  });
} catch (err) {
  console.error('[SERVER] Failed to start:', err);
  process.exit(1);
}

export default app;
