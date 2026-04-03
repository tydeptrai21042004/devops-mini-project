const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const PORT = Number(process.env.PORT || 5000);
const APP_NAME = process.env.APP_NAME || "DevOps Mini Project";
const SQLITE_PATH = process.env.SQLITE_PATH || "/app/data/tasks.db";

const databaseDirectory = path.dirname(SQLITE_PATH);
fs.mkdirSync(databaseDirectory, { recursive: true });

const db = new sqlite3.Database(SQLITE_PATH, (error) => {
  if (error) {
    console.error("Failed to open SQLite database:", error.message);
    process.exit(1);
  }

  console.log(`SQLite database connected at ${SQLITE_PATH}`);
});

const app = express();
app.use(cors());
app.use(express.json());

function runQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function getQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row);
    });
  });
}

function allQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows);
    });
  });
}

function mapTaskRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    is_done: Boolean(row.is_done),
    created_at: row.created_at,
  };
}

async function initializeDatabase() {
  await runQuery(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      is_done INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/tasks", async (_req, res) => {
  try {
    const rows = await allQuery(
      `SELECT id, title, description, is_done, created_at FROM tasks ORDER BY id DESC`
    );

    res.status(200).json({
      appName: APP_NAME,
      count: rows.length,
      data: rows.map(mapTaskRow),
    });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    res.status(500).json({ message: "Failed to fetch tasks." });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    const { title, description = "" } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Title is required." });
    }

    const result = await runQuery(
      `INSERT INTO tasks (title, description) VALUES (?, ?)`,
      [title.trim(), String(description).trim()]
    );

    const createdTask = await getQuery(
      `SELECT id, title, description, is_done, created_at FROM tasks WHERE id = ?`,
      [result.lastID]
    );

    return res.status(201).json({
      message: "Task created successfully.",
      data: mapTaskRow(createdTask),
    });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return res.status(500).json({ message: "Failed to create task." });
  }
});

app.put("/api/tasks/:id", async (req, res) => {
  try {
    const taskId = Number(req.params.id);
    const { isDone } = req.body;

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({ message: "Invalid task id." });
    }

    if (typeof isDone !== "boolean") {
      return res.status(400).json({ message: "isDone must be boolean." });
    }

    const result = await runQuery(
      `UPDATE tasks SET is_done = ? WHERE id = ?`,
      [isDone ? 1 : 0, taskId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    const updatedTask = await getQuery(
      `SELECT id, title, description, is_done, created_at FROM tasks WHERE id = ?`,
      [taskId]
    );

    return res.status(200).json({
      message: "Task updated successfully.",
      data: mapTaskRow(updatedTask),
    });
  } catch (error) {
    console.error("PUT /api/tasks/:id error:", error);
    return res.status(500).json({ message: "Failed to update task." });
  }
});

async function startServer() {
  try {
    await initializeDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`${APP_NAME} backend is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

process.on("SIGINT", () => {
  db.close(() => process.exit(0));
});

process.on("SIGTERM", () => {
  db.close(() => process.exit(0));
});

startServer();
