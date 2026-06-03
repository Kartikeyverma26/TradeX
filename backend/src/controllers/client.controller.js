import asyncHandler from '../utils/asyncHandler.js';
import * as clientService from '../services/client.service.js';

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await clientService.getAll());
});

export const create = asyncHandler(async (req, res) => {
  const saved = await clientService.create(req.body);
  res.status(201).location(`/api/clients/${saved.id}`).json(saved);
});

export const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  res.json(await clientService.update(id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await clientService.remove(id);
  res.status(204).send();
});
