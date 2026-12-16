import pool from '../db/database.js';

const lessonSelect = `
  SELECT l.id, l.title, l.lesson_date, l.start_time, l.end_time,
         l.description, l.classroom, l.status, l.subject_id, l.teacher_id,
         s.name AS subject, t.full_name AS teacher,
         l.created_at, l.updated_at
  FROM lessons l
  JOIN subjects s ON s.id = l.subject_id
  LEFT JOIN teachers t ON t.id = l.teacher_id
`;

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function validateLesson(body, partial = false) {
  const required = ['title', 'lesson_date', 'start_time', 'end_time', 'subject_id'];
  if (!partial) {
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || body[field] === '') {
        return `Поле ${field} обязательно.`;
      }
    }
  } else {
    for (const field of required) {
      if (body[field] !== undefined && (body[field] === null || body[field] === '')) {
        return `Поле ${field} не может быть пустым.`;
      }
    }
  }

  if (body.title !== undefined && (typeof body.title !== 'string' || !body.title.trim())) return 'Название занятия должно быть непустой строкой.';
  if (body.lesson_date !== undefined && !validDate(body.lesson_date)) return 'Дата должна быть в формате ГГГГ-ММ-ДД.';
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
  if (body.start_time !== undefined && !timePattern.test(body.start_time)) return 'Некорректное время начала.';
  if (body.end_time !== undefined && !timePattern.test(body.end_time)) return 'Некорректное время окончания.';
  if (body.start_time !== undefined && body.end_time !== undefined && body.start_time >= body.end_time) return 'Время начала должно быть раньше времени окончания.';
  if (body.subject_id !== undefined && (!Number.isInteger(Number(body.subject_id)) || Number(body.subject_id) < 1)) return 'Некорректный subject_id.';
  if (body.teacher_id !== undefined && body.teacher_id !== null && body.teacher_id !== '' && (!Number.isInteger(Number(body.teacher_id)) || Number(body.teacher_id) < 1)) return 'Некорректный teacher_id.';
  if (body.status !== undefined && !['Предстоит', 'Выполнено'].includes(body.status)) return 'Статус должен быть «Предстоит» или «Выполнено».';
  return null;
}

export async function getLessons(req, res, next) {
  try {
    const { date, status, subject_id, from, to } = req.query;
    const conditions = [];
    const values = [];
    const add = (sql, value) => { values.push(value); conditions.push(sql.replace('?', `$${values.length}`)); };

    if (date) {
      if (!validDate(date)) return res.status(400).json({ error: 'Параметр date должен иметь формат ГГГГ-ММ-ДД.' });
      add('l.lesson_date = ?', date);
    }
    if (from) {
      if (!validDate(from)) return res.status(400).json({ error: 'Параметр from должен иметь формат ГГГГ-ММ-ДД.' });
      add('l.lesson_date >= ?', from);
    }
    if (to) {
      if (!validDate(to)) return res.status(400).json({ error: 'Параметр to должен иметь формат ГГГГ-ММ-ДД.' });
      add('l.lesson_date <= ?', to);
    }
    if (status) {
      if (!['Предстоит', 'Выполнено'].includes(status)) return res.status(400).json({ error: 'Недопустимый статус.' });
      add('l.status = ?', status);
    }
    if (subject_id) {
      if (!Number.isInteger(Number(subject_id)) || Number(subject_id) < 1) return res.status(400).json({ error: 'Некорректный subject_id.' });
      add('l.subject_id = ?', Number(subject_id));
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(
      `${lessonSelect} ${where} ORDER BY l.lesson_date, l.start_time`,
      values
    );
    res.json(result.rows);
  } catch (error) { next(error); }
}

export async function getLessonById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор занятия.' });
    const result = await pool.query(`${lessonSelect} WHERE l.id=$1`, [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Занятие не найдено.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function createLesson(req, res, next) {
  try {
    const body = req.body ?? {};
    const errorMessage = validateLesson(body);
    if (errorMessage) return res.status(400).json({ error: errorMessage });

    const { title, lesson_date, start_time, end_time, description = null,
      classroom = null, status = 'Предстоит', subject_id, teacher_id = null } = body;

    const result = await pool.query(
      `INSERT INTO lessons
       (title, lesson_date, start_time, end_time, description, classroom, status, subject_id, teacher_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [title.trim(), lesson_date, start_time, end_time, description, classroom,
       status, Number(subject_id), teacher_id ? Number(teacher_id) : null]
    );
    const created = await pool.query(`${lessonSelect} WHERE l.id=$1`, [result.rows[0].id]);
    res.status(201).json(created.rows[0]);
  } catch (error) { next(error); }
}

export async function updateLesson(req, res, next) {
  try {
    const body = req.body ?? {};
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор занятия.' });
    const fields = ['title', 'lesson_date', 'start_time', 'end_time', 'description', 'classroom', 'status', 'subject_id', 'teacher_id'];
    const currentResult = await pool.query('SELECT * FROM lessons WHERE id=$1', [id]);
    if (!currentResult.rowCount) return res.status(404).json({ error: 'Занятие не найдено.' });
    const current = currentResult.rows[0];
    const merged = {
      ...current,
      lesson_date: current.lesson_date instanceof Date
        ? current.lesson_date.toISOString().slice(0, 10)
        : String(current.lesson_date).slice(0, 10),
      ...body,
    };
    const errorMessage = validateLesson(merged, true);
    if (errorMessage) return res.status(400).json({ error: errorMessage });

    const values = [];
    const setters = [];
    for (const field of fields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        let value = body[field];
        if (field === 'subject_id') value = Number(value);
        if (field === 'teacher_id') value = value ? Number(value) : null;
        if (field === 'title') value = value.trim();
        values.push(value);
        setters.push(`${field}=$${values.length}`);
      }
    }
    if (!setters.length) return res.status(400).json({ error: 'Не переданы поля для изменения.' });
    values.push(id);
    const updated = await pool.query(
      `UPDATE lessons SET ${setters.join(', ')}, updated_at=CURRENT_TIMESTAMP WHERE id=$${values.length} RETURNING id`,
      values
    );
    const result = await pool.query(`${lessonSelect} WHERE l.id=$1`, [updated.rows[0].id]);
    res.json(result.rows[0]);
  } catch (error) { next(error); }
}

export async function deleteLesson(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор занятия.' });
    const result = await pool.query('DELETE FROM lessons WHERE id=$1 RETURNING id', [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Занятие не найдено.' });
    res.json({ message: 'Занятие удалено.', id });
  } catch (error) { next(error); }
}

export async function updateLessonStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Некорректный идентификатор занятия.' });
    if (!['Предстоит', 'Выполнено'].includes(status)) return res.status(400).json({ error: 'Статус должен быть «Предстоит» или «Выполнено».' });
    const result = await pool.query(
      'UPDATE lessons SET status=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING id',
      [status, id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Занятие не найдено.' });
    const lesson = await pool.query(`${lessonSelect} WHERE l.id=$1`, [id]);
    res.json(lesson.rows[0]);
  } catch (error) { next(error); }
}

export async function getDailyStats(req, res, next) {
  try {
    const { date } = req.query;
    if (!date || !validDate(date)) return res.status(400).json({ error: 'Укажите дату в формате ГГГГ-ММ-ДД в параметре date.' });
    const result = await pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE status='Выполнено')::int AS completed,
              COUNT(*) FILTER (WHERE status='Предстоит')::int AS upcoming,
              COALESCE(SUM(EXTRACT(EPOCH FROM (end_time - start_time))/60), 0)::int AS total_minutes
       FROM lessons
       WHERE lesson_date=$1`,
      [date]
    );
    const row = result.rows[0];
    res.json({
      date,
      total: row.total,
      completed: row.completed,
      upcoming: row.upcoming,
      total_minutes: row.total_minutes,
      total_hours: Number((row.total_minutes / 60).toFixed(2)),
    });
  } catch (error) { next(error); }
}
