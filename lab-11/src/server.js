import dotenv from 'dotenv';
import app from './app.js';
import pool from './db/database.js';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);

const server = app.listen(PORT, () => {
  console.log(`StudyPlan API запущен: http://localhost:${PORT}`);
});

async function shutdown() {
  console.log('Завершение работы сервера...');
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
