import asyncHandler from '../utils/asyncHandler.js';
import { parsePageQuery } from '../utils/pagination.js';
import * as shipmentService from '../services/shipment.service.js';

export const getPage = asyncHandler(async (req, res) => {
  const { page, size } = parsePageQuery(req.query);
  const sort = req.query.sort || 'id,asc';
  res.json(await shipmentService.getPage(page, size, sort));
});

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await shipmentService.getAll());
});

export const getStats = asyncHandler(async (_req, res) => {
  res.json(await shipmentService.getStats());
});

export const create = asyncHandler(async (req, res) => {
  const saved = await shipmentService.create(req.body);
  res.status(201).location(`/api/shipments/${saved.id}`).json(saved);
});

export const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  res.json(await shipmentService.update(id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await shipmentService.remove(id);
  res.status(204).send();
});
