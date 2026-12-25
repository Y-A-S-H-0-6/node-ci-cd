import type { Response } from "express";
import { pool, logActivity } from "../config/db.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

function formatProject(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    status: row.status,
    progress: row.progress,
    due: row.due,
    members: Array.isArray(row.members) ? row.members : [],
    createdAt: row.created_at,
  };
}

export async function getProjects(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      `SELECT id, name, description, category, status, progress, due, members, created_at
       FROM projects
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );

    return res.json({ projects: result.rows.map(formatProject) });
  } catch (err) {
    console.error("GetProjects error:", err);
    return res.status(500).json({ error: "Failed to fetch projects" });
  }
}

export async function createProject(req: AuthRequest, res: Response) {
  try {
    const name = String(req.body.name || "").trim();
    const description = String(req.body.description || "New project workspace ready for planning.").trim();
    const category = String(req.body.category || "Development").trim();
    const status = String(req.body.status || "Active").trim();
    const due = String(req.body.due || "TBD").trim();
    const progress = status === "Completed" ? 100 : Math.max(0, Math.min(100, Number(req.body.progress ?? 10)));
    const members = Array.isArray(req.body.members) ? req.body.members : ["ME"];

    if (!name) {
      return res.status(400).json({ error: "Project name is required" });
    }

    const result = await pool.query(
      `INSERT INTO projects (user_id, name, description, category, status, progress, due, members)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
       RETURNING id, name, description, category, status, progress, due, members, created_at`,
      [req.userId, name, description, category, status, progress, due, JSON.stringify(members)]
    );

    const project = formatProject(result.rows[0]);
    await logActivity(req.userId!, "Created project", `Started "${project.name}"`);

    return res.status(201).json({ project });
  } catch (err) {
    console.error("CreateProject error:", err);
    return res.status(500).json({ error: "Failed to create project" });
  }
}

export async function updateProject(req: AuthRequest, res: Response) {
  try {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId)) {
      return res.status(400).json({ error: "Invalid project ID" });
    }

    const progress = Math.max(0, Math.min(100, Number(req.body.progress)));
    const status = String(req.body.status || (progress === 100 ? "Completed" : "Active"));

    const result = await pool.query(
      `UPDATE projects
       SET progress = $1, status = $2
       WHERE id = $3 AND user_id = $4
       RETURNING id, name, description, category, status, progress, due, members, created_at`,
      [progress, status, projectId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = formatProject(result.rows[0]);
    await logActivity(req.userId!, "Updated project", `"${project.name}" is now at ${project.progress}%`);

    return res.json({ project });
  } catch (err) {
    console.error("UpdateProject error:", err);
    return res.status(500).json({ error: "Failed to update project" });
  }
}

export async function deleteProject(req: AuthRequest, res: Response) {
  try {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId)) {
      return res.status(400).json({ error: "Invalid project ID" });
    }

    const result = await pool.query(
      "DELETE FROM projects WHERE id = $1 AND user_id = $2 RETURNING name",
      [projectId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    await logActivity(req.userId!, "Deleted project", `Removed "${result.rows[0].name}"`);

    return res.json({ deleted: true });
  } catch (err) {
    console.error("DeleteProject error:", err);
    return res.status(500).json({ error: "Failed to delete project" });
  }
}

