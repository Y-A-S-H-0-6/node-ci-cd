import { Router } from "express";
import healthRouter from "./health.routes.js";
import authRouter from "./auth.routes.js";
import taskRouter from "./task.routes.js";
import projectRouter from "./project.routes.js";
import activityRouter from "./activity.routes.js";

const router = Router();

router.use("/", healthRouter);
router.use("/auth", authRouter);
router.use("/tasks", taskRouter);
router.use("/projects", projectRouter);
router.use("/activities", activityRouter);

export default router;
