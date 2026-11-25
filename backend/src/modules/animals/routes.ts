import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { handleUploadErrors, uploadPhoto } from '../../middlewares/upload-photo';
import {
  adminAnimalsQuerySchema,
  animalIdParamsSchema,
  createAnimalSchema,
  markAdoptedSchema,
  publicAnimalsQuerySchema,
  updateAnimalSchema,
} from './schemas';
import * as animalsController from './controller';

export const publicAnimalsRoutes = Router();
publicAnimalsRoutes.get(
  '/',
  validate({ query: publicAnimalsQuerySchema }),
  animalsController.listPublic,
);
publicAnimalsRoutes.get(
  '/:id',
  validate({ params: animalIdParamsSchema }),
  animalsController.getPublic,
);

export const adminAnimalsRoutes = Router();
adminAnimalsRoutes.use(authenticate, authorize('admin', 'voluntario'));

adminAnimalsRoutes.get(
  '/',
  validate({ query: adminAnimalsQuerySchema }),
  animalsController.listAdmin,
);
adminAnimalsRoutes.get(
  '/:id',
  validate({ params: animalIdParamsSchema }),
  animalsController.getAdmin,
);
adminAnimalsRoutes.post('/', validate({ body: createAnimalSchema }), animalsController.create);
adminAnimalsRoutes.patch(
  '/:id',
  validate({ params: animalIdParamsSchema, body: updateAnimalSchema }),
  animalsController.update,
);
adminAnimalsRoutes.delete(
  '/:id',
  validate({ params: animalIdParamsSchema }),
  animalsController.remove,
);
adminAnimalsRoutes.post(
  '/:id/photo',
  validate({ params: animalIdParamsSchema }),
  uploadPhoto,
  handleUploadErrors,
  animalsController.uploadPhoto,
);

export const adminMarkAdoptedRoutes = Router();
adminMarkAdoptedRoutes.post(
  '/:id/mark-adopted',
  authenticate,
  authorize('admin'),
  validate({ params: animalIdParamsSchema, body: markAdoptedSchema }),
  animalsController.markAdopted,
);
