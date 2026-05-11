/* ── Smart Task Manager — app.js ──────────────────────────── */

// ── WebSocket connection ───────────────────────────────────
const socket = io();
let allTasks = [];

socket.on('connect', () => console.log('WebSocket connected'));

socket.on('task_update', (data) => {
  showToast(data.message, 'info');
  loadTasks();
  loadAnalytics();
});

// ── Boot ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  loadAnalytics();

  document.getElementById('task-form').addEventListener('submit', handleTaskFormSubmit);
});

// ── Navigation ─────────────────────────────────────────────
function showSection(name) {
  document.getElementById('section-title').textContent =
    name === 'dashboard' ? 'Dashboard' : name === 'tasks' ? 'My Tasks' : 'Analytics';

  ['nav-dashboard', 'nav-tasks', 'nav-analytics'].forEach(id =>
    document.getElementById(id).classList.remove('active')
  );
  document.getElementById(`nav-${name}`).classList.add('active');
  return false;
}

// ── Load tasks ─────────────────────────────────────────────
async function loadTasks() {
  try {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    if (data.success) {
      allTasks = data.tasks;
      renderTasks(allTasks);
    }
  } catch {
    showToast('Failed to load tasks.', 'error');
  }
}

// ── Load analytics ─────────────────────────────────────────
async function loadAnalytics() {
  try {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    if (data.success) renderAnalytics(data.analytics);
  } catch {
    console.error('Failed to load analytics');
  }
}

// ── Render task table ──────────────────────────────────────
function renderTasks(tasks) {
  const tbody = document.getElementById('task-tbody');
  if (!tasks.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No tasks yet — add one!</td></tr>';
    return;
  }
  tbody.innerHTML = tasks.map((t, i) => `
    <tr id="row-${t.id}">
      <td>${i + 1}</td>
      <td class="task-title-cell">${escHtml(t.title)}</td>
      <td class="task-desc-cell" title="${escHtml(t.description)}">${escHtml(t.description) || '<span style="color:var(--muted)">—</span>'}</td>
      <td>${priorityBadge(t.priority)}</td>
      <td>${statusBadge(t.status)}</td>
      <td style="white-space:nowrap;color:var(--muted)">${t.created_at}</td>
      <td>
        <div class="action-btns">
          <button class="btn btn-success btn-sm" onclick="openEditModal(${JSON.stringify(t).replace(/"/g,'&quot;')})" title="Edit">✎</button>
          <button class="btn btn-danger btn-sm"  onclick="deleteTask(${t.id})" title="Delete">✕</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ── Render analytics cards ─────────────────────────────────
function renderAnalytics(a) {
  document.getElementById('stat-total').textContent     = a.total;
  document.getElementById('stat-completed').textContent = a.completed;
  document.getElementById('stat-pending').textContent   = a.pending;
  document.getElementById('stat-inprogress').textContent= a.in_progress;
  document.getElementById('stat-pct').textContent       = a.completion_percentage + '%';

  // Progress bars
  const pct = a.total > 0 ? a.completion_percentage : 0;
  document.getElementById('bar-completed').style.width  = `${(a.completed / (a.total||1)) * 100}%`;
  document.getElementById('bar-pending').style.width    = `${(a.pending   / (a.total||1)) * 100}%`;
  document.getElementById('bar-inprogress').style.width = `${(a.in_progress / (a.total||1)) * 100}%`;

  // SVG ring  (circumference of r=24 circle ≈ 150.796)
  const circ = 2 * Math.PI * 24;
  const dash  = (pct / 100) * circ;
  document.getElementById('ring-fill').setAttribute('stroke-dasharray', `${dash} ${circ}`);
}

// ── Filters ────────────────────────────────────────────────
function applyFilters() {
  const status   = document.getElementById('filter-status').value;
  const priority = document.getElementById('filter-priority').value;
  const search   = document.getElementById('filter-search').value.toLowerCase();

  const filtered = allTasks.filter(t => {
    const matchStatus   = !status   || t.status   === status;
    const matchPriority = !priority || t.priority === priority;
    const matchSearch   = !search   || t.title.toLowerCase().includes(search) || (t.description||'').toLowerCase().includes(search);
    return matchStatus && matchPriority && matchSearch;
  });

  renderTasks(filtered);
}

// ── Modal helpers ──────────────────────────────────────────
function openTaskModal() {
  document.getElementById('modal-title').textContent  = 'Add New Task';
  document.getElementById('modal-submit-btn').textContent = 'Save Task';
  document.getElementById('task-id').value       = '';
  document.getElementById('task-title').value    = '';
  document.getElementById('task-desc').value     = '';
  document.getElementById('task-priority').value = 'Medium';
  document.getElementById('task-status').value   = 'Pending';
  document.getElementById('task-modal').style.display = 'flex';
}

function openEditModal(task) {
  document.getElementById('modal-title').textContent  = 'Edit Task';
  document.getElementById('modal-submit-btn').textContent = 'Update Task';
  document.getElementById('task-id').value       = task.id;
  document.getElementById('task-title').value    = task.title;
  document.getElementById('task-desc').value     = task.description;
  document.getElementById('task-priority').value = task.priority;
  document.getElementById('task-status').value   = task.status;
  document.getElementById('task-modal').style.display = 'flex';
}

function closeTaskModal(event) {
  if (event && event.target !== document.getElementById('task-modal')) return;
  document.getElementById('task-modal').style.display = 'none';
}

// ── Form submit (add or edit) ──────────────────────────────
async function handleTaskFormSubmit(e) {
  e.preventDefault();
  const id    = document.getElementById('task-id').value;
  const title = document.getElementById('task-title').value.trim();
  if (!title) { showToast('Title is required.', 'error'); return; }

  const payload = {
    title,
    description: document.getElementById('task-desc').value.trim(),
    priority:    document.getElementById('task-priority').value,
    status:      document.getElementById('task-status').value,
  };

  const btn = document.getElementById('modal-submit-btn');
  btn.disabled = true;

  try {
    const url    = id ? `/api/tasks/${id}` : '/api/tasks';
    const method = id ? 'PUT' : 'POST';
    const res    = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById('task-modal').style.display = 'none';
      showToast(id ? 'Task updated!' : 'Task added!', 'success');
      loadTasks();
      loadAnalytics();
    } else {
      showToast(data.message || 'Error saving task.', 'error');
    }
  } catch {
    showToast('Network error.', 'error');
  } finally {
    btn.disabled = false;
  }
}

// ── Delete task ────────────────────────────────────────────
async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    const res  = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showToast('Task deleted.', 'success');
      loadTasks();
      loadAnalytics();
    }
  } catch {
    showToast('Failed to delete task.', 'error');
  }
}

// ── Toast notifications ────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast     = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ── Badge helpers ──────────────────────────────────────────
function priorityBadge(p) {
  const cls = { High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' }[p] || '';
  return `<span class="badge ${cls}">${escHtml(p)}</span>`;
}

function statusBadge(s) {
  const cls = { Pending: 'badge-pending', 'In Progress': 'badge-inprogress', Completed: 'badge-completed' }[s] || '';
  return `<span class="badge ${cls}">${escHtml(s)}</span>`;
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
