from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from extensions import db, socketio
from models import Task
from analytics import get_task_analytics

tasks_bp = Blueprint('tasks', __name__, url_prefix='/api')


# ── GET all tasks ──────────────────────────────────────────────────────────────
@tasks_bp.route('/tasks', methods=['GET'])
@login_required
def get_tasks():
    tasks = Task.query.filter_by(user_id=current_user.id).order_by(Task.created_at.desc()).all()
    return jsonify({'success': True, 'tasks': [t.to_dict() for t in tasks]})


# ── ADD a task ─────────────────────────────────────────────────────────────────
@tasks_bp.route('/tasks', methods=['POST'])
@login_required
def add_task():
    data = request.get_json()
    if not data or not data.get('title', '').strip():
        return jsonify({'success': False, 'message': 'Title is required.'}), 400

    task = Task(
        user_id=current_user.id,
        title=data['title'].strip(),
        description=data.get('description', '').strip(),
        priority=data.get('priority', 'Medium'),
        status=data.get('status', 'Pending'),
    )
    db.session.add(task)
    db.session.commit()

    socketio.emit('task_update', {
        'action': 'added',
        'task': task.to_dict(),
        'message': f'New task added: {task.title}',
    })
    return jsonify({'success': True, 'task': task.to_dict()}), 201


# ── UPDATE a task ──────────────────────────────────────────────────────────────
@tasks_bp.route('/tasks/<int:task_id>', methods=['PUT'])
@login_required
def update_task(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    data = request.get_json()

    if 'title' in data:
        task.title = data['title'].strip()
    if 'description' in data:
        task.description = data['description'].strip()
    if 'priority' in data:
        task.priority = data['priority']
    if 'status' in data:
        task.status = data['status']

    db.session.commit()

    socketio.emit('task_update', {
        'action': 'updated',
        'task': task.to_dict(),
        'message': f'Task updated: {task.title}',
    })
    return jsonify({'success': True, 'task': task.to_dict()})


# ── DELETE a task ──────────────────────────────────────────────────────────────
@tasks_bp.route('/tasks/<int:task_id>', methods=['DELETE'])
@login_required
def delete_task(task_id):
    task = Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()
    title = task.title
    db.session.delete(task)
    db.session.commit()

    socketio.emit('task_update', {
        'action': 'deleted',
        'task_id': task_id,
        'message': f'Task deleted: {title}',
    })
    return jsonify({'success': True, 'message': 'Task deleted.'})


# ── ANALYTICS ──────────────────────────────────────────────────────────────────
@tasks_bp.route('/analytics', methods=['GET'])
@login_required
def get_analytics():
    tasks = Task.query.filter_by(user_id=current_user.id).all()
    return jsonify({'success': True, 'analytics': get_task_analytics(tasks)})
