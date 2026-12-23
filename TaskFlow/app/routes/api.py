from datetime import date
import re
from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from app import db
from app.models import Task, Category, Status

api = Blueprint("api", __name__)
PRIORITIES = {"low", "medium", "high"}

def error(message, status=400):
    return jsonify({"error": message}), status

def validate_task(data, partial=False):
    if not isinstance(data, dict):
        return None, "Тело запроса должно быть JSON-объектом"
    result = {}
    if not partial or "title" in data:
        title = data.get("title")
        if not isinstance(title, str) or not title.strip():
            return None, "Название задачи обязательно"
        if len(title.strip()) > 160:
            return None, "Название не должно превышать 160 символов"
        result["title"] = title.strip()
    if "description" in data:
        description = data["description"]
        if not isinstance(description, str) or len(description) > 5000:
            return None, "Описание должно быть текстом до 5000 символов"
        result["description"] = description.strip()
    elif not partial:
        result["description"] = ""
    if "due_date" in data:
        value = data["due_date"]
        if value in (None, ""):
            result["due_date"] = None
        else:
            try:
                result["due_date"] = date.fromisoformat(value)
            except (TypeError, ValueError):
                return None, "Дата должна быть в формате ГГГГ-ММ-ДД"
    if "priority" in data or not partial:
        priority = data.get("priority", "medium")
        if priority not in PRIORITIES:
            return None, "Приоритет должен быть low, medium или high"
        result["priority"] = priority
    for field, model in (("category_id", Category), ("status_id", Status)):
        if field in data or not partial:
            value = data.get(field)
            try:
                value = int(value)
            except (TypeError, ValueError):
                return None, f"{field} должен быть целым числом"
            if not db.session.get(model, value):
                return None, f"Объект {field}={value} не найден"
            result[field] = value
    return result, None

@api.get("/tasks")
def get_tasks():
    query = Task.query
    status = request.args.get("status")
    category_id = request.args.get("category_id")
    search = request.args.get("q", "").strip()
    if status:
        query = query.join(Status).filter(Status.slug == status)
    if category_id:
        try:
            query = query.filter(Task.category_id == int(category_id))
        except ValueError:
            return error("category_id должен быть целым числом")
    if search:
        query = query.filter(Task.title.ilike(f"%{search}%"))
    tasks = query.order_by(Task.created_at.desc()).all()
    return jsonify({"items": [task.to_dict() for task in tasks], "total": len(tasks)})

@api.get("/tasks/<int:task_id>")
def get_task(task_id):
    task = db.session.get(Task, task_id)
    return (jsonify(task.to_dict()), 200) if task else error("Задача не найдена", 404)

@api.post("/tasks")
def create_task():
    data, message = validate_task(request.get_json(silent=True))
    if message:
        return error(message)
    task = Task(**data)
    try:
        db.session.add(task)
        db.session.commit()
        return jsonify(task.to_dict()), 201
    except SQLAlchemyError:
        db.session.rollback()
        return error("Не удалось сохранить задачу", 500)

@api.put("/tasks/<int:task_id>")
def update_task(task_id):
    task = db.session.get(Task, task_id)
    if not task:
        return error("Задача не найдена", 404)
    data, message = validate_task(request.get_json(silent=True), partial=True)
    if message:
        return error(message)
    for key, value in data.items():
        setattr(task, key, value)
    try:
        db.session.commit()
        return jsonify(task.to_dict())
    except SQLAlchemyError:
        db.session.rollback()
        return error("Не удалось обновить задачу", 500)

@api.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    task = db.session.get(Task, task_id)
    if not task:
        return error("Задача не найдена", 404)
    db.session.delete(task)
    db.session.commit()
    return jsonify({"message": "Задача удалена", "id": task_id})

@api.get("/categories")
def get_categories():
    categories = Category.query.order_by(Category.name).all()
    return jsonify({"items": [item.to_dict() for item in categories], "total": len(categories)})

@api.get("/statuses")
def get_statuses():
    statuses = Status.query.order_by(Status.sort_order).all()
    return jsonify({"items": [item.to_dict() for item in statuses], "total": len(statuses)})

@api.post("/categories")
def create_category():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("name"), str) or not data["name"].strip():
        return error("Укажите название категории")
    name = data["name"].strip()
    if len(name) > 80:
        return error("Название категории не должно превышать 80 символов")
    color = data.get("color", "#64748b")
    if not isinstance(color, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
        return error("Цвет должен быть в формате #RRGGBB")
    category = Category(name=name, color=color)
    db.session.add(category)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return error("Категория с таким названием уже существует", 409)
    return jsonify(category.to_dict()), 201

@api.errorhandler(404)
def api_not_found(_error):
    return error("Ресурс не найден", 404)
