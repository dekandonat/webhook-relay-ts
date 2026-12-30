import "dotenv/config";
import startWorker from "./worker.js";

console.log("Webhook delivery worker running...");
startWorker();
