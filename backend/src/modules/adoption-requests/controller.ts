import type { NextFunction, Request, Response } from 'express';
import { sendData, sendList } from '../../lib/response';
import { paramId } from '../../lib/params';
import * as service from './service';
import type { AdminAdoptionRequestsQuery, CreateAdoptionRequestInput } from './schemas';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createAdoptionRequest(req.body as CreateAdoptionRequestInput);
    return sendData(res, result, 201);
  } catch (error) {
    return next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.listAdminRequests(
      req.query as unknown as AdminAdoptionRequestsQuery,
    );
    return sendList(res, result.data, result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAdminRequestById(paramId(req));
    return sendData(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function approve(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.approveRequest(paramId(req), req.user!.id);
    return sendData(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function reject(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.rejectRequest(paramId(req), req.user!.id);
    return sendData(res, result);
  } catch (error) {
    return next(error);
  }
}
