import type { NextFunction, Request, Response } from 'express';
import { sendData } from '../../lib/response';
import * as service from './service';
import type { UpdateSettingsInput } from './schemas';

export async function getPublic(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.getPublicSettings();
    return sendData(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function getAdmin(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.getAdminSettings();
    return sendData(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.updateSettings(req.user!.id, req.body as UpdateSettingsInput);
    return sendData(res, data);
  } catch (error) {
    return next(error);
  }
}
