import asyncHandler from '../utils/asyncHandler.js';
import { parsePageQuery } from '../utils/pagination.js';
import * as productService from '../services/product.service.js';

export const getAll = asyncHandler(async (_req, res) => {
  res.json(await productService.getAll());
});

export const getPage = asyncHandler(async (req, res) => {
  const { page, size } = parsePageQuery(req.query);
  const sort = req.query.sort || 'id,asc';
  res.json(await productService.getPage(page, size, sort));
});

export const search = asyncHandler(async (req, res) => {
  const name = req.query.name;
  if (!name) {
    return res.status(400).json({ message: 'Query parameter "name" is required' });
  }
  const { page, size } = parsePageQuery(req.query);
  res.json(await productService.searchByName(name, page, size));
});

export const getStats = asyncHandler(async (_req, res) => {
  res.json(await productService.getStats());
});

export const create = asyncHandler(async (req, res) => {
  const saved = await productService.create(req.body);
  res.status(201).location(`/api/products/${saved.id}`).json(saved);
});

export const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  res.json(await productService.update(id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await productService.remove(id);
  res.status(204).send();
});
