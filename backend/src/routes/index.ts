import * as records from "../controllers/transactions.js";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { signup, signin, logout } from "../controllers/auth.js";
import { authenticated } from "../middleware/session.js";

export const api = Router();
const limit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  message: { error: "Too many attempts. Try again later." },
});
api.get("/health", (_req, res) => res.json({ status: "ok" }));
api.post("/auth/register", limit, signup);
api.post("/auth/login", limit, signin);
api.post("/auth/logout", logout);
api.get("/auth/me", authenticated, (_req, res) => res.json(res.locals.user));

api.use("/transactions", authenticated);
api.route("/transactions").get(records.list).post(records.create);
api
  .route("/transactions/:id")
  .get(records.get)
  .put(records.update)
  .delete(records.remove);
api.get("/dashboard/summary", authenticated, records.summary);
