import AppError from '../utils/AppError.js';
import { buildPageResult } from '../utils/pagination.js';
import { resolveProductSort } from '../utils/sortColumns.js';
import * as productRepo from '../repositories/product.repository.js';

export async function getAll() {
  return productRepo.findAll();
}

export async function getPage(page, size, sortParam) {
  const { column, direction } = resolveProductSort(sortParam);
  const offset = page * size;
  const { rows, total } = await productRepo.findPage(offset, size, column, direction);
  return buildPageResult(rows, total, page, size);
}

export async function searchByName(name, page, size) {
  const offset = page * size;
  const { rows, total } = await productRepo.searchByName(name, offset, size);
  return buildPageResult(rows, total, page, size);
}

export async function getStats() {
  const products = await productRepo.findAll();
  return {
    totalProducts: await productRepo.count(),
    totalQuantity: await productRepo.sumQuantity(),
    averagePrice: await productRepo.averagePrice(),
    uniqueCategories: await productRepo.countDistinctCategories(),
    products,
  };
}

export async function create(data) {
  return productRepo.insert(data);
}

export async function update(id, data) {
  const existing = await productRepo.findById(id);
  if (!existing) throw new AppError('Product not found', 404);
  await productRepo.update(id, data);
  return productRepo.findById(id);
}

export async function remove(id) {
  const affected = await productRepo.remove(id);
  if (!affected) throw new AppError('Product not found', 404);
}
