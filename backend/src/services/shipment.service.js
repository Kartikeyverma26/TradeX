import AppError from '../utils/AppError.js';
import { buildPageResult } from '../utils/pagination.js';
import { resolveShipmentSort } from '../utils/sortColumns.js';
import * as shipmentRepo from '../repositories/shipment.repository.js';

export async function getPage(page, size, sortParam) {
  const { column, direction } = resolveShipmentSort(sortParam);
  const offset = page * size;
  const { rows, total } = await shipmentRepo.findPage(offset, size, column, direction);
  return buildPageResult(rows, total, page, size);
}

export async function getAll() {
  return shipmentRepo.findAll();
}

export async function getStats() {
  return {
    totalShipments: await shipmentRepo.count(),
    transitShipments: await shipmentRepo.countByStatus('In Transit'),
    deliveredShipments: await shipmentRepo.countByStatus('Delivered'),
    pendingShipments: await shipmentRepo.countByStatus('Pending'),
  };
}

export async function create(data) {
  return shipmentRepo.insert({
    ...data,
    shipmentDate: String(data.shipmentDate).slice(0, 10),
  });
}

export async function update(id, data) {
  const existing = await shipmentRepo.findById(id);
  if (!existing) throw new AppError('Shipment not found', 404);
  await shipmentRepo.update(id, {
    ...data,
    shipmentDate: String(data.shipmentDate).slice(0, 10),
  });
  return shipmentRepo.findById(id);
}

export async function remove(id) {
  const affected = await shipmentRepo.remove(id);
  if (!affected) throw new AppError('Shipment not found', 404);
}
