import express from "express";
import { type Router, type Request, type Response } from "express";
import { prisma } from "../db.js";

const listRouter: Router = express.Router();

listRouter.get("/", async (req: Request, res: Response) => {
  try {
    const list = await prisma.endpoint.findMany({ omit: { secretKey: true } });
    res.status(200).json({ result: "success", data: list });
  } catch (err) {
    res.status(500).json({ result: "fail", message: "Internal server error" });
  }
});

export default listRouter;
