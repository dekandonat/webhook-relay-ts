import express from "express";
import { type Router, type Request, type Response } from "express";
import { prisma } from "../db.js";
import { Prisma } from "../generated/prisma/client.js";
import { z } from "zod";
import crypto from "crypto";

const eventRouter: Router = express.Router();

const EventSchema = z.object({
  endpointId: z.string().uuid("Invalid endpoint ID"),
  eventType: z.string().min(1, "eventType is required"),
  payload: z.record(z.string(), z.unknown()),
  idempotencyKey: z.string().min(1).optional(),
});

export type EventBody = z.infer<typeof EventSchema>;

eventRouter.post("/", async (req: Request, res: Response) => {
  const parsed = EventSchema.safeParse(req.body);

  if (!parsed.success) {
    res
      .status(400)
      .json({ result: "fail", message: parsed.error.flatten().fieldErrors });
    return;
  }

  const { endpointId, eventType, payload } = parsed.data;

  const idempotencyKey =
    req.header("idempotency-key") ?? parsed.data.idempotencyKey;

  if (!idempotencyKey) {
    res
      .status(400)
      .json({ result: "fail", message: "Idempotency key is missing" });
    return;
  }
  try {
    const endpoint = await prisma.endpoint.findUnique({
      where: { id: endpointId },
      select: { id: true, isActive: true },
    });

    if (!endpoint) {
      res.status(404).json({ result: "fail", message: "Endpoint not found" });
      return;
    }

    if (!endpoint.isActive) {
      res
        .status(422)
        .json({ result: "fail", message: "Endpoint is not active" });
      return;
    }

    const event = await prisma.event.create({
      data: {
        endpointId: endpoint.id,
        idempotencyKey,
        eventType,
        payload: payload as Prisma.InputJsonValue,
      },
    });

    res.status(202).json({ result: "success", data: event });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const existingEvent = await prisma.event.findUnique({
        where: { idempotencyKey },
      });

      res.status(200).json({ result: "success", data: existingEvent });
      return;
    }

    res.status(500).json({ result: "fail", message: "Internal Server Error" });
  }
});

export default eventRouter;
