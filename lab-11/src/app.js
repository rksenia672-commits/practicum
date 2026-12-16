import express from 'express';
import cors from 'cors';
import lessonsRoutes from './routes/lessonsRoutes.js';
import subjectsRoutes from './routes/subjectsRoutes.js';
import teachersRoutes from './routes/teachersRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    name: 'StudyPlan API',
    version: '1.0.0',
    message: 'Сервер планировщика учебного дня работает.',
    endpoints: ['/api/lessons', '/api/subjects', '/api/teachers', '/api/health']
  });
});

app.get('/api/health', async (req, res, next) => {
  try {
    const { default: pool } = await import('./db/database.js');
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) { next(error); }
});

app.use('/api/lessons', lessonsRoutes);
app.use('/api/subjects', subjectsRoutes);
app.use('/api/teachers', teachersRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
