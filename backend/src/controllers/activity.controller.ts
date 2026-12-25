import type { Response } from "express";
import { pool } from "../config/db.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

export async function getActivities(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      `SELECT id, action, details, created_at
       FROM activities
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [req.userId]
    );

    return res.json({
      activities: result.rows.map((row) => ({
        id: row.id,
        action: row.action,
        details: row.details,
        createdAt: row.created_at,
      })),
    });
  } catch (err) {
    console.error("GetActivities error:", err);
    return res.status(500).json({ error: "Failed to fetch activities" });
  }
}

