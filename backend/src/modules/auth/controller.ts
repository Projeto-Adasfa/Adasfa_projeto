import type { NextFunction, Request, Response } from 'express';
import { sendData } from '../../lib/response';
import * as authService from './service';
import type { LoginInput } from './schemas';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body as LoginInput);
    return sendData(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.getMe(req.user!.id);
    return sendData(res, result);
  } catch (error) {
    return next(error);
  }
}
