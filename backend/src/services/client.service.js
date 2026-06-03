import AppError from '../utils/AppError.js';
import * as clientRepo from '../repositories/client.repository.js';

export async function getAll() {
  return clientRepo.findAll();
}

export async function create(data) {
  return clientRepo.insert(data);
}

export async function update(id, data) {
  const existing = await clientRepo.findById(id);
  if (!existing) throw new AppError('Client not found', 404);
  await clientRepo.update(id, data);
  return clientRepo.findById(id);
}

export async function remove(id) {
  const affected = await clientRepo.remove(id);
  if (!affected) throw new AppError('Client not found', 404);
}
