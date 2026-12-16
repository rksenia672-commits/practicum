import pool from '../db/database.js';

export async function getTeachers(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT t.id, t.full_name, t.email, COUNT(l.id)::int AS lessons_count
       FROM teachers t
       LEFT JOIN lessons l ON l.teacher_id = t.id
       GROUP BY t.id
       ORDER BY t.full_name`
    );
    res.json(result.rows);
  } catch (error) { next(error); }
}

export async function getTeacherById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор преподавателя.' });
    const result = await pool.query('SELECT * FROM teachers WHERE id=$1', [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Преподаватель не найден.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function createTeacher(req, res, next) {
  try {
    const { full_name, email = null } = req.body ?? {};
    if (typeof full_name !== 'string' || !full_name.trim()) {
      return res.status(400).json({ error: 'ФИО преподавателя обязательно.' });
    }
    const result = await pool.query(
      'INSERT INTO teachers (full_name, email) VALUES ($1, $2) RETURNING *',
      [full_name.trim(), email]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function updateTeacher(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { full_name, email = null } = req.body ?? {};
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор.' });
    if (typeof full_name !== 'string' || !full_name.trim()) return res.status(400).json({ error: 'ФИО преподавателя обязательно.' });
    const result = await pool.query(
      'UPDATE teachers SET full_name=$1, email=$2 WHERE id=$3 RETURNING *',
      [full_name.trim(), email, id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Преподаватель не найден.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function deleteTeacher(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор.' });
    const result = await pool.query('DELETE FROM teachers WHERE id=$1 RETURNING id', [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Преподаватель не найден.' });
    res.json({ message: 'Преподаватель удалён.', id });
  } catch (error) { next(error); }
}
