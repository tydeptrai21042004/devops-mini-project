# DevOps Mini Project (SQLite Version)

A complete sample project updated to use **SQLite** instead of PostgreSQL.

## Stack

- **Frontend:** HTML/CSS/Vanilla JS served by Nginx
- **Backend:** Node.js + Express
- **Database:** SQLite
- **DevOps:** Docker, Docker Compose, environment variables

## Features

- Home page shows a task list loaded from the backend
- Form to add a new task
- Button to mark a task as done / pending
- `/about` page shows student information from environment variables
- `/health` returns a health-check response

## Project structure

```text
.
├── .env.example
├── docker-compose.yml
├── data/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/server.js
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── docker-entrypoint.sh
    └── public/
```

## Setup

1. Copy `.env.example` to `.env`
2. Update these values in `.env`:
   - `APP_NAME`
   - `STUDENT_NAME`
   - `STUDENT_ID`
   - `STUDENT_CLASS`
3. Run:

```bash
docker compose up --build
```

## URLs

- Frontend: `http://localhost:3000`
- About page: `http://localhost:3000/about`
- Health check (through frontend reverse proxy): `http://localhost:3000/health`
- Backend direct health check: `http://localhost:5000/health`

## Backend APIs

- `GET /api/tasks` — get all tasks
- `POST /api/tasks` — create a task
- `PUT /api/tasks/:id` — update task status
- `GET /health` — health check

## Example `.env`

```env
APP_NAME=Student Task Manager
PORT=5000
FRONTEND_PORT=3000
SQLITE_PATH=/app/data/tasks.db
STUDENT_NAME=Nguyen Van A
STUDENT_ID=2212345
STUDENT_CLASS=SE1234
```

## Notes about SQLite

SQLite is a **file-based database**, so this version no longer needs a separate PostgreSQL container.
The database file is stored in the root `data/` folder and mounted into the backend container.

## Docker Hub

After building successfully, you can tag and push the images:

```bash
docker build -t <dockerhub-username>/devops-mini-backend:latest ./backend
docker build -t <dockerhub-username>/devops-mini-frontend:latest ./frontend

docker push <dockerhub-username>/devops-mini-backend:latest
docker push <dockerhub-username>/devops-mini-frontend:latest
```
