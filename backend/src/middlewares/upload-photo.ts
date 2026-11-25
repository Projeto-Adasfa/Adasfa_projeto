import multer from 'multer';
import type { NextFunction, Request, Response } from 'express';
import { AppError, payloadTooLarge, unsupportedMedia } from '../lib/errors';

const MAX_BYTES = 5 * 1024 * 1024;

export const uploadPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter(_req, file, cb) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      cb(new AppError('UNSUPPORTED_MEDIA_TYPE', 'Tipo de arquivo não suportado.', 415));
      return;
    }
    cb(null, true);
  },
}).single('photo');

export function handleUploadErrors(err: unknown, _req: Request, _res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    return next(err);
  }
  if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'LIMIT_FILE_SIZE') {
    return next(payloadTooLarge());
  }
  if (err instanceof Error && err.message.includes('UNSUPPORTED')) {
    return next(unsupportedMedia());
  }
  return next(err);
}
