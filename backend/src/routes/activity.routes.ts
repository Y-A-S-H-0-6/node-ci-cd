import { Router } from "express";
import { getActivities } from "../controllers/activity.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const activityRouter = Router();

activityRouter.use(requireAuth);
activityRouter.get("/", getActivities);

export default activityRouter;

