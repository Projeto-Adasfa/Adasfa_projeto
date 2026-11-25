import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { validate } from '../../middlewares/validate';
import { updateSettingsSchema } from './schemas';
import * as controller from './controller';

export const publicSettingsRoutes = Router();
publicSettingsRoutes.get('/', controller.getPublic);

export const adminSettingsRoutes = Router();
adminSettingsRoutes.use(authenticate, authorize('admin'));
adminSettingsRoutes.get('/', controller.getAdmin);
adminSettingsRoutes.patch('/', validate({ body: updateSettingsSchema }), controller.update);
