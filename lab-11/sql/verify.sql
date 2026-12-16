-- Контрольная проверка после выполнения setup.sql
SELECT 'subjects' AS table_name, COUNT(*) AS records FROM subjects
UNION ALL
SELECT 'teachers', COUNT(*) FROM teachers
UNION ALL
SELECT 'lessons', COUNT(*) FROM lessons;

-- Проверка связей: запрос должен вернуть 0
SELECT COUNT(*) AS lessons_with_broken_links
FROM lessons l
LEFT JOIN subjects s ON s.id = l.subject_id
LEFT JOIN teachers t ON t.id = l.teacher_id
WHERE s.id IS NULL OR (l.teacher_id IS NOT NULL AND t.id IS NULL);

-- Пример расписания на выбранную дату
SELECT l.lesson_date, l.start_time, l.end_time, s.name AS subject,
       t.full_name AS teacher, l.classroom, l.status
FROM lessons l
JOIN subjects s ON s.id = l.subject_id
LEFT JOIN teachers t ON t.id = l.teacher_id
WHERE l.lesson_date = DATE '2026-12-16'
ORDER BY l.start_time;
