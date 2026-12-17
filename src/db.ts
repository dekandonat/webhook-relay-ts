import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

const connectionString = process.env["DATABASE_URL"];
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Check your .env file.");
}

// Prisma 7 talks to Postgres through a driver adapter (node-postgres here).
const adapter = new PrismaPg({ connectionString });

// One shared client for the whole app. Import it wherever you need the database:
//   import { prisma } from "./db.js";
export const prisma = new PrismaClient({ adapter });
