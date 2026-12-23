
import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from config import Config

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env", override=True)

db = SQLAlchemy()


def create_app(config_class=Config):
    app = Flask(
        __name__,
        static_folder="static",
        static_url_path="/static"
    )

    app.config.from_object(config_class)

    db.init_app(app)

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    from app.models import Category, Status, Task
    from app.routes.api import api

    app.register_blueprint(api, url_prefix="/api")

    @app.get("/")
    def index():
        return send_from_directory(app.static_folder, "index.html")

    @app.get("/health")
    def health():
        return jsonify({"status": "ok", "service": "TaskFlow API"})

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Маршрут не найден"}), 404

    @app.errorhandler(500)
    def internal_error(_error):
        db.session.rollback()
        return jsonify({"error": "Внутренняя ошибка сервера"}), 500

    return app
