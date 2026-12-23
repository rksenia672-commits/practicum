from app import db
from app.models import Category, Status, Task

def seed_database():
    if Status.query.count() == 0:
        db.session.add_all([
            Status(name="К выполнению", slug="todo", color="#64748b", sort_order=1),
            Status(name="В работе", slug="in-progress", color="#3b82f6", sort_order=2),
            Status(name="Выполнено", slug="done", color="#16a34a", sort_order=3),
        ])
    if Category.query.count() == 0:
        db.session.add_all([
            Category(name="Учёба", color="#8b5cf6"),
            Category(name="Работа", color="#0ea5e9"),
            Category(name="Личное", color="#f59e0b"),
            Category(name="Покупки", color="#ec4899"),
        ])
    db.session.commit()
    if Task.query.count() == 0:
        categories = {c.name: c for c in Category.query.all()}
        statuses = {s.slug: s for s in Status.query.all()}
        db.session.add_all([
            Task(title="Подготовить план проекта", description="Сформировать основные этапы и сроки.", priority="high", category=categories["Учёба"], status=statuses["in-progress"]),
            Task(title="Разобрать входящие письма", description="Ответить на важные сообщения.", priority="medium", category=categories["Работа"], status=statuses["todo"]),
            Task(title="Купить продукты на неделю", description="Составить список покупок перед магазином.", priority="low", category=categories["Покупки"], status=statuses["done"]),
        ])
        db.session.commit()
