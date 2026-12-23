INSERT INTO statuses (name, slug, color, sort_order) VALUES
('К выполнению','todo','#64748b',1),
('В работе','in-progress','#3b82f6',2),
('Выполнено','done','#16a34a',3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, color) VALUES
('Учёба','#8b5cf6'),('Работа','#0ea5e9'),('Личное','#f59e0b'),('Покупки','#ec4899')
ON CONFLICT (name) DO NOTHING;

INSERT INTO tasks (title, description, priority, category_id, status_id)
SELECT 'Подготовить план проекта','Сформировать основные этапы и сроки.','high',c.id,s.id
FROM categories c, statuses s WHERE c.name='Учёба' AND s.slug='in-progress'
AND NOT EXISTS (SELECT 1 FROM tasks WHERE title='Подготовить план проекта');

INSERT INTO tasks (title, description, priority, category_id, status_id)
SELECT 'Разобрать входящие письма','Ответить на важные сообщения.','medium',c.id,s.id
FROM categories c, statuses s WHERE c.name='Работа' AND s.slug='todo'
AND NOT EXISTS (SELECT 1 FROM tasks WHERE title='Разобрать входящие письма');
