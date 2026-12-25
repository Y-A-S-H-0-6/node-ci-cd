import type { Response } from "express";
import { pool, logActivity } from "../config/db.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

function formatTask(row: Record<string, unknown>) {
  return {
    id: row.id,
    title: row.title,
    due: row.due,
    category: row.category,
    priority: row.priority,
    completed: row.completed,
    dueToday: row.due_today,
    createdAt: row.created_at,
  };
}

export async function getTasks(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      `SELECT id, title, due, category, priority, completed, due_today, created_at
       FROM tasks
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );

    return res.json({ tasks: result.rows.map(formatTask) });
  } catch (err) {
    console.error("GetTasks error:", err);
    return res.status(500).json({ error: "Failed to fetch tasks" });
  }
}

export async function createTask(req: AuthRequest, res: Response) {
  try {
    const title = String(req.body.title || "").trim();
    const due = String(req.body.due || "Today").trim();
    const category = String(req.body.category || "Development").trim();
    const priority = String(req.body.priority || "Medium").trim();
    const dueToday = req.body.dueToday !== undefined ? Boolean(req.body.dueToday) : true;

    if (!title) {
      return res.status(400).json({ error: "Task title is required" });
    }

    const result = await pool.query(
      `INSERT INTO tasks (user_id, title, due, category, priority, due_today)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, due, category, priority, completed, due_today, created_at`,
      [req.userId, title, due, category, priority, dueToday]
    );

    const task = formatTask(result.rows[0]);
    await logActivity(req.userId!, "Added task", `Created "${task.title}"`);

    return res.status(201).json({ task });
  } catch (err) {
    console.error("CreateTask error:", err);
    return res.status(500).json({ error: "Failed to create task" });
  }
}

export async function updateTask(req: AuthRequest, res: Response) {
  try {
    const taskId = Number(req.params.id);
    if (!Number.isInteger(taskId)) {
      return res.status(400).json({ error: "Invalid task ID" });
    }

    const completed = Boolean(req.body.completed);
    const priority = completed ? "Done" : String(req.body.priority || "Medium");

    const result = await pool.query(
      `UPDATE tasks
       SET completed = $1, priority = $2
       WHERE id = $3 AND user_id = $4
       RETURNING id, title, due, category, priority, completed, due_today, created_at`,
      [completed, priority, taskId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const task = formatTask(result.rows[0]);
    await logActivity(
      req.userId!,
      completed ? "Completed task" : "Reopened task",
      `"${task.title}"`
    );

    return res.json({ task });
  } catch (err) {
    console.error("UpdateTask error:", err);
    return res.status(500).json({ error: "Failed to update task" });
  }
}

export async function deleteTask(req: AuthRequest, res: Response) {
  try {
    const taskId = Number(req.params.id);
    if (!Number.isInteger(taskId)) {
      return res.status(400).json({ error: "Invalid task ID" });
    }

    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING title",
      [taskId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    await logActivity(req.userId!, "Deleted task", `Removed "${result.rows[0].title}"`);

    return res.json({ deleted: true });
  } catch (err) {
    console.error("DeleteTask error:", err);
    return res.status(500).json({ error: "Failed to delete task" });
  }
}

