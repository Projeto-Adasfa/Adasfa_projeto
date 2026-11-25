import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { adoptionRequestRateLimit } from '../../middlewares/rate-limit';
import {
  adminAdoptionRequestsQuerySchema,
  adoptionRequestIdParamsSchema,
  createAdoptionRequestSchema,
} from './schemas';
import * as controller from './controller';

export const publicAdoptionRequestRoutes = Router();
publicAdoptionRequestRoutes.post(
  '/',
  adoptionRequestRateLimit,
  validate({ body: createAdoptionRequestSchema }),
  controller.create,
);

export const adminAdoptionRequestRoutes = Router();
adminAdoptionRequestRoutes.use(authenticate, authorize('admin'));

adminAdoptionRequestRoutes.get(
  '/',
  validate({ query: adminAdoptionRequestsQuerySchema }),
  controller.list,
);
adminAdoptionRequestRoutes.get(
  '/:id',
  validate({ params: adoptionRequestIdParamsSchema }),
  controller.getById,
);
adminAdoptionRequestRoutes.post(
  '/:id/approve',
  validate({ params: adoptionRequestIdParamsSchema }),
  controller.approve,
);
adminAdoptionRequestRoutes.post(
  '/:id/reject',
  validate({ params: adoptionRequestIdParamsSchema }),
  controller.reject,
);
