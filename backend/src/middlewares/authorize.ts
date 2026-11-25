import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '@prisma/client';
import { forbidden, unauthorized } from '../lib/errors';

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(unauthorized());
    }
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      return next(forbidden());
    }
    return next();
  };
}
