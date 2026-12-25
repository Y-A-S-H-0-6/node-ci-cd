import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool, logActivity } from "../config/db.js";
import { env } from "../config/env.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

function formatUser(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    defaultPriority: row.default_priority,
    emailNotifications: row.email_notifications,
    weeklySummary: row.weekly_summary,
    dueReminders: row.due_reminders,
    createdAt: row.created_at,
  };
}

function signToken(userId: number) {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign({ userId }, env.JWT_SECRET, options);
}

export async function signup(req: Request, res: Response) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, default_priority, email_notifications, weekly_summary, due_reminders, created_at`,
      [name, email, passwordHash]
    );

    const user = result.rows[0];
    await logActivity(user.id, "Signed up", `Created account for ${user.name}`);

    const token = signToken(user.id);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Failed to create account" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const identifier = String(req.body.identifier || req.body.email || "").trim();
    const password = String(req.body.password || "");

    if (!identifier || !password) {
      return res.status(400).json({ error: "Name/email and password are required" });
    }

    const result = await pool.query(
      `SELECT id, name, email, password_hash, role, default_priority, email_notifications, weekly_summary, due_reminders, created_at
       FROM users
       WHERE LOWER(email) = LOWER($1) OR LOWER(name) = LOWER($1)
       LIMIT 1`,
      [identifier]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    await logActivity(user.id, "Logged in", `Signed in as ${user.name}`);

    const token = signToken(user.id);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Failed to sign in" });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, default_priority, email_notifications, weekly_summary, due_reminders, created_at
       FROM users
       WHERE id = $1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ user: formatUser(result.rows[0]) });
  } catch (err) {
    console.error("GetMe error:", err);
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const role = String(req.body.role || "Team Member").trim();
    const defaultPriority = String(req.body.defaultPriority || "Medium");
    const emailNotifications = Boolean(req.body.emailNotifications);
    const weeklySummary = Boolean(req.body.weeklySummary);
    const dueReminders = Boolean(req.body.dueReminders);

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1,
           email = $2,
           role = $3,
           default_priority = $4,
           email_notifications = $5,
           weekly_summary = $6,
           due_reminders = $7
       WHERE id = $8
       RETURNING id, name, email, role, default_priority, email_notifications, weekly_summary, due_reminders, created_at`,
      [name, email, role, defaultPriority, emailNotifications, weeklySummary, dueReminders, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    await logActivity(req.userId!, "Updated profile", `Saved settings for ${name}`);

    return res.json({ user: formatUser(result.rows[0]) });
  } catch (err) {
    const pgErr = err as { code?: string };
    if (pgErr.code === "23505") {
      return res.status(409).json({ error: "That email is already in use" });
    }
    console.error("UpdateProfile error:", err);
    return res.status(500).json({ error: "Failed to update profile" });
  }
}

