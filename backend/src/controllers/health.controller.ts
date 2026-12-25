import type { Request, Response } from "express";

export const getHome = (_req: Request, res: Response) => {
  return res.send("It's working 🙌");
};

// CI/CD deployment testing endpoint
export const getVersion = (_req: Request, res: Response) => {
  return res.json({
    message: "CI/CD Pipeline Working Successfully 🚀",
    version: "2.0",
    deployed: true,
    timestamp: new Date().toISOString(),
  });
};

