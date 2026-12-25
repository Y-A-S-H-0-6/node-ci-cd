import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../controllers/project.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const projectRouter = Router();

projectRouter.use(requireAuth);
projectRouter.get("/", getProjects);
projectRouter.post("/", createProject);
projectRouter.patch("/:id", updateProject);
projectRouter.delete("/:id", deleteProject);

export default projectRouter;

