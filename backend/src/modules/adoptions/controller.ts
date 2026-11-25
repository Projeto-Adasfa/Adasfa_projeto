import type { NextFunction, Request, Response } from 'express';
import { sendList } from '../../lib/response';
import * as service from './service';
import type { AdminAdoptionsQuery } from './schemas';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.listAdoptions(req.query as unknown as AdminAdoptionsQuery);
    return sendList(res, result.data, result.meta);
  } catch (error) {
    return next(error);
  }
}
