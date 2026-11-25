import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import { corsMiddleware } from './config/cors';
import { env } from './config/env';
import { errorHandler } from './middlewares/error-handler';
import { authRoutes } from './modules/auth/routes';
import { usersRoutes } from './modules/users/routes';
import {
  adminAnimalsRoutes,
  adminMarkAdoptedRoutes,
  publicAnimalsRoutes,
} from './modules/animals/routes';
import {
  adminAdoptionRequestRoutes,
  publicAdoptionRequestRoutes,
} from './modules/adoption-requests/routes';
import { adminAdoptionsRoutes } from './modules/adoptions/routes';
import { dashboardRoutes } from './modules/dashboard/routes';
import { adminSettingsRoutes, publicSettingsRoutes } from './modules/public-settings/routes';
import { setupSwagger } from './docs/openapi';
import { ensureUploadDirs } from './modules/media/service';

export function createApp() {
  const app = express();

  void ensureUploadDirs();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(corsMiddleware);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(
    '/uploads',
    express.static(path.resolve(process.cwd(), env.UPLOAD_DIR), {
      fallthrough: true,
      index: false,
      maxAge: '7d',
    }),
  );

  app.get('/health', (_req, res) => {
    res.status(200).json({
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  if (env.ENABLE_SWAGGER && env.NODE_ENV !== 'production') {
    setupSwagger(app);
  } else if (env.ENABLE_SWAGGER && env.NODE_ENV === 'production') {
    setupSwagger(app);
  }

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/animals', publicAnimalsRoutes);
  app.use('/api/v1/adoption-requests', publicAdoptionRequestRoutes);
  app.use('/api/v1/public-settings', publicSettingsRoutes);

  app.use('/api/v1/admin/animals', adminAnimalsRoutes);
  app.use('/api/v1/admin/animals', adminMarkAdoptedRoutes);
  app.use('/api/v1/admin/adoption-requests', adminAdoptionRequestRoutes);
  app.use('/api/v1/admin/adoptions', adminAdoptionsRoutes);
  app.use('/api/v1/admin/dashboard', dashboardRoutes);
  app.use('/api/v1/admin/users', usersRoutes);
  app.use('/api/v1/admin/settings', adminSettingsRoutes);

  app.use(errorHandler);

  return app;
}
