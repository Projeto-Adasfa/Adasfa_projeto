import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { validate } from '../../middlewares/validate';
import { createUserSchema, updateUserSchema, userIdParamsSchema } from './schemas';
import * as usersController from './controller';

export const usersRoutes = Router();

usersRoutes.use(authenticate, authorize('admin'));

usersRoutes.get('/', usersController.list);
usersRoutes.post('/', validate({ body: createUserSchema }), usersController.create);
usersRoutes.patch(
  '/:id',
  validate({ params: userIdParamsSchema, body: updateUserSchema }),
  usersController.update,
);
