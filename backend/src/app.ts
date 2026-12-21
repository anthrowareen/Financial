import express from "express";
import helmet from "helmet";
import { errors, protect } from "./middleware/http.js";
import { api } from "./routes/index.js";
export const app = express();
if (process.env.VERCEL === "1") app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet(), protect, express.json({ limit: "16kb" }));
app.use("/api", api);
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});
app.use(errors);
export default app;
