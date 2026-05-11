# Smart Task Manager

A Python Flask-based Smart Task Management System built for the internship assignment.

## Tech Stack
- **Python / Flask** — Web framework & REST API
- **SQLite** (dev) / **PostgreSQL** (production) — via SQLAlchemy ORM
- **Pandas & NumPy** — Analytics module
- **Flask-SocketIO** — Real-time WebSocket updates
- **HTML / CSS / JavaScript** — Frontend UI

---

## Project Structure
```
├── app.py              # Flask app factory + entry point
├── config.py           # Configuration (DB URI, secret key)
├── extensions.py       # SQLAlchemy, LoginManager, SocketIO instances
├── models.py           # User & Task database models
├── analytics.py        # Pandas & NumPy analytics
├── sockets.py          # WebSocket event handlers
├── schema.sql          # PostgreSQL schema (for submission)
├── requirements.txt    # Python dependencies
├── routes/
│   ├── auth.py         # Register / Login / Logout
│   └── tasks.py        # CRUD REST API + Analytics endpoint
├── templates/
│   ├── base.html
│   ├── index.html      # Login page
│   ├── register.html
│   └── dashboard.html  # Main app dashboard
└── static/
    ├── css/style.css
    └── js/app.js
```

---

## Setup & Run

### 1. Clone / download the project
```bash
cd "python project"
```

### 2. Create a virtual environment
```bash
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # macOS/Linux
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the application
```bash
python app.py
```

Visit **http://localhost:5000** in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register a new user |
| POST | `/login` | Login |
| GET  | `/logout` | Logout |
| GET  | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Add a new task |
| PUT  | `/api/tasks/<id>` | Update a task |
| DELETE | `/api/tasks/<id>` | Delete a task |
| GET  | `/api/analytics` | Get analytics data |

---

## Switch to PostgreSQL
In `config.py`, change:
```python
SQLALCHEMY_DATABASE_URI = 'postgresql://user:password@localhost:5432/task_manager'
```
Then run `schema.sql` to initialise the database.

---

## Features
- User registration, login, logout with hashed passwords
- Full task CRUD with Title, Description, Priority, Status, Created Date
- Real-time WebSocket notifications on task changes
- Analytics dashboard using Pandas & NumPy
- Responsive dark-themed UI with glassmorphism design
