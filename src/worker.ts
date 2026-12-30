import { time } from "console";
import { prisma } from "./db.js";

interface ClaimedEvent {
  id: string;
  endpointId: string;
  eventType: string;
  payload: unknown;
  attemptCount: number;
  targetUrl: string;
  secretKey: string;
  isActive: boolean;
}

async function claimEvents(amount: number): Promise<ClaimedEvent[]> {
  return prisma.$queryRaw<ClaimedEvent[]>`
    WITH due AS (
      SELECT e.id
      FROM "Event" e
      WHERE e.status IN ('PENDING', 'RETRYING')
        AND e."nextRetryAt" <= NOW()
      ORDER BY e."nextRetryAt" ASC
      LIMIT ${amount}
      FOR UPDATE SKIP LOCKED
    )
    UPDATE "Event" e
    SET status = 'RETRYING'
    FROM due
    JOIN "Endpoint" ep ON ep.id = (
      SELECT "endpointId" FROM "Event" WHERE id = due.id
    )
    WHERE e.id = due.id
    RETURNING
      e.id,
      e."endpointId",
      e."eventType",
      e.payload,
      e."attemptCount",
      ep."targetUrl",
      ep."secretKey",
      ep."isActive";
  `;
}

async function processEvent(event: ClaimedEvent): Promise<void> {
  if (!event.isActive) return;

  try {
    const url: string = event.targetUrl;
    const secretKey: string = event.secretKey;
    const jsonbody = JSON.stringify({
      id: event.id,
      type: event.eventType,
      data: event.payload,
    });

    const result = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "WebhookRelay/1.0",
      },
      body: jsonbody,
      signal: AbortSignal.timeout(10_000),
    });

    if (result.ok) {
      //handle success
    } else {
      //handle fail
    }
  } catch (err) {}
}

export default function startWorker() {
  async function Poll() {}
}
