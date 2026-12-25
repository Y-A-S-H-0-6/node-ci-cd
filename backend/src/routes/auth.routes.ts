import { Router } from "express";
import { getMe, login, signup, updateProfile } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const authRouter = Router();

authRouter.post("/signup", signup);
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, getMe);
authRouter.put("/profile", requireAuth, updateProfile);

export default authRouter;

