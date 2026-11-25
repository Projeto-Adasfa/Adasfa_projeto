import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { validate } from '../../middlewares/validate';
import { adminAdoptionsQuerySchema } from './schemas';
import * as controller from './controller';

export const adminAdoptionsRoutes = Router();

adminAdoptionsRoutes.get(
  '/',
  authenticate,
  authorize('admin'),
  validate({ query: adminAdoptionsQuerySchema }),
  controller.list,
);
