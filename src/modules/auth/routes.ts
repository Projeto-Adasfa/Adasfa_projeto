import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/authenticate';
import { loginRateLimit } from '../../middlewares/rate-limit';
import { loginSchema } from './schemas';
import * as authController from './controller';

export const authRoutes = Router();

authRoutes.post('/login', loginRateLimit, validate({ body: loginSchema }), authController.login);
authRoutes.get('/me', authenticate, authController.me);
