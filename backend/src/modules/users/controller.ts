import type { NextFunction, Request, Response } from 'express';
import { sendData, sendList } from '../../lib/response';
import { paramId } from '../../lib/params';
import * as usersService from './service';
import type { CreateUserInput, UpdateUserInput } from './schemas';

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await usersService.listUsers();
    return sendList(res, users, { page: 1, limit: users.length || 1, total: users.length });
  } catch (error) {
    return next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.createUser(req.user!.id, req.body as CreateUserInput);
    return sendData(res, user, 201);
  } catch (error) {
    return next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.updateUser(req.user!.id, paramId(req), req.body as UpdateUserInput);
    return sendData(res, user);
  } catch (error) {
    return next(error);
  }
}
