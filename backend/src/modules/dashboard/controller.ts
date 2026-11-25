import type { NextFunction, Request, Response } from 'express';
import { sendData } from '../../lib/response';
import * as service from './service';

export async function summary(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.getSummary();
    return sendData(res, data);
  } catch (error) {
    return next(error);
  }
}
