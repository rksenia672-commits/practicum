import pool from '../db/database.js';

export async function getSubjects(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.description,
              COUNT(l.id)::int AS lessons_count
       FROM subjects s
       LEFT JOIN lessons l ON l.subject_id = s.id
       GROUP BY s.id
       ORDER BY s.name`
    );
    res.json(result.rows);
  } catch (error) { next(error); }
}

export async function getSubjectById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Некорректный идентификатор предмета.' });
    }
    const result = await pool.query('SELECT * FROM subjects WHERE id = $1', [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Предмет не найден.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function createSubject(req, res, next) {
  try {
    const { name, description = null } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Название предмета обязательно.' });
    }
    const result = await pool.query(
      'INSERT INTO subjects (name, description) VALUES ($1, $2) RETURNING *',
      [name.trim(), description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function updateSubject(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { name, description = null } = req.body ?? {};
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор.' });
    if (typeof name !== 'string' || !name.trim()) return res.status(400).json({ error: 'Название предмета обязательно.' });
    const result = await pool.query(
      'UPDATE subjects SET name=$1, description=$2 WHERE id=$3 RETURNING *',
      [name.trim(), description, id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Предмет не найден.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function deleteSubject(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор.' });
    const result = await pool.query('DELETE FROM subjects WHERE id=$1 RETURNING id', [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Предмет не найден.' });
    res.json({ message: 'Предмет удалён.', id });
  } catch (error) { next(error); }
}
