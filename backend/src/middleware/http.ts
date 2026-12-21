import type { RequestHandler, ErrorRequestHandler } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { Prisma } from "../generated/prisma/client.js";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export const protect: RequestHandler = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    if (req.get("Origin") !== env.APP_ORIGIN || req.get("X-Finora") !== "1")
      throw new HttpError(403, "Invalid request origin.");
    if (!req.is("application/json") && req.method !== "DELETE")
      throw new HttpError(415, "Expected JSON.");
  }
  next();
};
export const errors: ErrorRequestHandler = (err, _req, res, _next) => {
  let problem = new HttpError(500, "Something went wrong. Please try again.");
  if (err instanceof HttpError) problem = err;
  else if (err instanceof z.ZodError)
    problem = new HttpError(
      400,
      "Check " + (err.issues[0]?.path[0]?.toString() || "request fields") + ".",
    );
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") problem = new HttpError(404, "Record not found.");
    if (err.code === "P2002")
      problem = new HttpError(409, "This email is already registered.");
  } else if (err.type === "entity.parse.failed")
    problem = new HttpError(400, "Invalid JSON.");
  else if (err.type === "entity.too.large")
    problem = new HttpError(413, "Request too large.");
  if (problem.status === 500)
    console.error("Request failed", err.name, err.code);
  res.status(problem.status).json({ error: problem.message });
};
