import express from "express";
import { z } from "zod";
import { type Router, type Request, type Response } from "express";
import crypto from "crypto";
import { prisma } from "../db.js";

const registerRouter: Router = express.Router();

const createEndPointSchema = z.object({
  targetUrl: z.string().url("Must be a valid url"),
});

registerRouter.post("/", async (req: Request, res: Response) => {
  try {
    const parsed = createEndPointSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const secretKey = `whsec_${crypto.randomBytes(24).toString("hex")}`;

    const endpoint = await prisma.endpoint.create({
      data: {
        targetUrl: parsed.data.targetUrl,
        secretKey,
      },
    });

    res.status(201).json({ result: "success", data: endpoint });
  } catch (err) {
    res.status(500).json({ result: "fail", message: "Internal server error" });
  }
});

export default registerRouter;
