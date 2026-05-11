import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'smart-task-manager-secret-2024'
    # SQLite for local development — swap URI to PostgreSQL in production
    # PostgreSQL: postgresql://user:password@localhost:5432/task_manager
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///taskmanager.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
