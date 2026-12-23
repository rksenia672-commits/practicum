from datetime import datetime, timezone
from app import db

class Category(db.Model):
    __tablename__ = "categories"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False)
    color = db.Column(db.String(7), nullable=False, default="#64748b")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    tasks = db.relationship("Task", back_populates="category")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "color": self.color}

class Status(db.Model):
    __tablename__ = "statuses"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(40), unique=True, nullable=False)
    slug = db.Column(db.String(40), unique=True, nullable=False)
    color = db.Column(db.String(7), nullable=False)
    sort_order = db.Column(db.Integer, nullable=False, default=0)
    tasks = db.relationship("Task", back_populates="status")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "slug": self.slug, "color": self.color}

class Task(db.Model):
    __tablename__ = "tasks"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(160), nullable=False)
    description = db.Column(db.Text, nullable=False, default="")
    due_date = db.Column(db.Date, nullable=True)
    priority = db.Column(db.String(10), nullable=False, default="medium")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False)
    status_id = db.Column(db.Integer, db.ForeignKey("statuses.id", ondelete="RESTRICT"), nullable=False)
    category = db.relationship("Category", back_populates="tasks")
    status = db.relationship("Status", back_populates="tasks")

    def to_dict(self):
        return {
            "id": self.id, "title": self.title, "description": self.description,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "priority": self.priority, "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
            "category": self.category.to_dict(), "status": self.status.to_dict()
        }
