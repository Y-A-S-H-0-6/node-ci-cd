import { Router } from "express";
import { getHome, getVersion } from "../controllers/health.controller.js";

const healthRouter = Router();

healthRouter.get("/", getHome);
healthRouter.get("/version", getVersion);

export default healthRouter;

