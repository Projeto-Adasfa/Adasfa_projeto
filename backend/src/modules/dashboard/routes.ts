import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import * as controller from './controller';

export const dashboardRoutes = Router();

dashboardRoutes.get(
  '/summary',
  authenticate,
  authorize('admin', 'voluntario'),
  controller.summary,
);
