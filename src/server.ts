import "dotenv/config";
import express from "express";
import { type Express, type Request, type Response } from "express";
import register from "./routers/register.js";
import list from "./routers/list.js";
import event from "./routers/event.js";

const app: Express = express();

app.use(express.json());

const PORT: number = Number(process.env["PORT"]) || 3000;

app.use("/endpoints", register);
app.use("/endpoints", list);
app.use("/events", event);

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ result: "success", message: "server running!" });
});

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
