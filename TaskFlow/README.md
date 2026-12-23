# TaskFlow — менеджер задач
Практическая работа №12. Разработка Backend-приложения на Python Flask с использованием PostgreSQL.  
**Вариант 1 — «Список задач».**

## Возможности
- список задач, просмотр задачи по ID, создание, редактирование и удаление;
- фильтрация по статусу и категории, поиск по названию;
- получение списка категорий и статусов;
- валидация входных данных и JSON-ответы с корректными HTTP-статусами;
- адаптивный интерфейс для работы со списком задач.

## Технологии
Python 3.10+, Flask, Flask-SQLAlchemy, PostgreSQL 16, SQLAlchemy, HTML, CSS, JavaScript, pytest.

## Быстрый запуск (рекомендуется, через Docker)
1. Установите Docker Desktop и запустите его.
2. Откройте терминал в папке проекта.
3. Запустите базу данных:
   ```bash
   docker compose up -d
   ```
   PostgreSQL создаст БД `task_manager`, таблицы и начальные записи автоматически.
4. Создайте виртуальное окружение и установите зависимости:
   ```bash
   python -m venv .venv
   ```
   Windows:
   ```powershell
   .venv\Scripts\activate
   ```
   macOS/Linux:
   ```bash
   source .venv/bin/activate
   ```
   Затем:
   ```bash
   pip install -r requirements.txt
   ```
5. Скопируйте `.env.example` в `.env` (при стандартном запуске значения уже подходят).
6. Запустите приложение:
   ```bash
   python run.py
   ```
7. Откройте в браузере: http://127.0.0.1:5000

Остановка PostgreSQL:
```bash
docker compose down
```
Чтобы также удалить данные БД:
```bash
docker compose down -v
```

## Запуск без Docker
1. Установите PostgreSQL и создайте базу `task_manager`.
2. Скопируйте `.env.example` в `.env` и укажите параметры подключения в `DATABASE_URL`.
3. Выполните `sql/schema.sql`, затем `sql/seed.sql` в базе `task_manager`.
4. Установите зависимости и выполните `python run.py`.

## REST API
Базовый адрес: `http://127.0.0.1:5000/api`

| Метод | Endpoint | Назначение |
|---|---|---|
| GET | `/tasks` | Список задач |
| GET | `/tasks/<id>` | Получение задачи |
| POST | `/tasks` | Создание задачи |
| PUT | `/tasks/<id>` | Изменение задачи |
| DELETE | `/tasks/<id>` | Удаление задачи |
| GET | `/tasks?status=todo` | Фильтр по статусу |
| GET | `/tasks?category_id=1` | Фильтр по категории |
| GET | `/tasks?q=проект` | Поиск по названию |
| GET | `/categories` | Список категорий |
| POST | `/categories` | Создание категории |
| GET | `/statuses` | Список статусов |
| GET | `/health` | Проверка сервера |

### Пример POST /api/tasks
```json
{
  "title": "Подготовить отчёт",
  "description": "Собрать результаты практической работы",
  "priority": "high",
  "due_date": "2026-12-25",
  "category_id": 1,
  "status_id": 1
}
```
`priority`: `low`, `medium`, `high`. Дата необязательна, формат `YYYY-MM-DD`.

## Структура БД
- `categories` — категории задач;
- `statuses` — справочник статусов;
- `tasks` — задачи со ссылками на категорию и статус.

Связи: `categories 1 — N tasks`, `statuses 1 — N tasks`. Внешние ключи и ограничения определены в `sql/schema.sql`.

## Тестирование
Тесты используют SQLite в памяти и не требуют запущенного PostgreSQL:
```bash
pytest -v
```
Проверяются доступность сервера, список задач, CRUD, валидация и фильтрация.

## Примечание
Для учебного локального запуска используются демонстрационные учётные данные PostgreSQL. Для реального размещения задайте собственный пароль и `SECRET_KEY` в переменных окружения. Файл `.env` не добавляется в Git.
