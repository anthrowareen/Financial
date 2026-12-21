import type { RequestHandler } from "express";
import { params, transaction, filters } from "../validators/index.js";
import * as service from "../services/transactions.js";

export const list: RequestHandler = async (req, res) => {
  res.json(await service.list(res.locals.user.id, filters.parse(req.query)));
};
export const get: RequestHandler = async (req, res) => {
  res.json(await service.get(res.locals.user.id, params.parse(req.params).id));
};
export const create: RequestHandler = async (req, res) => {
  res
    .status(201)
    .json(
      await service.create(res.locals.user.id, transaction.parse(req.body)),
    );
};
export const update: RequestHandler = async (req, res) => {
  res.json(
    await service.update(
      res.locals.user.id,
      params.parse(req.params).id,
      transaction.parse(req.body),
    ),
  );
};
export const remove: RequestHandler = async (req, res) => {
  await service.remove(res.locals.user.id, params.parse(req.params).id);
  res.status(204).end();
};
export const summary: RequestHandler = async (_req, res) => {
  res.json(await service.summary(res.locals.user.id));
};
