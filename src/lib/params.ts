import type { Request } from 'express';
import { validationError } from './errors';

export function paramId(req: Request, name = 'id'): string {
  const value = req.params[name];
  if (typeof value !== 'string') {
    throw validationError('Parâmetro inválido.');
  }
  return value;
}
