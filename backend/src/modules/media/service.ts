import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fromBuffer } from './file-type-compat.cjs';
import { env } from '../../config/env';
import { payloadTooLarge, unsupportedMedia, validationError } from '../../lib/errors';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function uploadsRoot() {
  return path.resolve(process.cwd(), env.UPLOAD_DIR);
}

function animalsDir() {
  return path.join(uploadsRoot(), 'animals');
}

export async function ensureUploadDirs() {
  await fs.mkdir(animalsDir(), { recursive: true });
}

export async function uploadAnimalPhoto(file: Express.Multer.File) {
  if (!file?.buffer?.length) {
    throw validationError('Arquivo photo é obrigatório.');
  }
  if (file.size > MAX_BYTES) {
    throw payloadTooLarge();
  }

  const detected = await fromBuffer(file.buffer);
  if (!detected || !ALLOWED_MIME.has(detected.mime)) {
    throw unsupportedMedia('Tipo de arquivo não suportado.');
  }

  await ensureUploadDirs();

  const ext = EXT_BY_MIME[detected.mime];
  const filename = `${randomUUID()}${ext}`;
  const absolutePath = path.join(animalsDir(), filename);
  await fs.writeFile(absolutePath, file.buffer);

  const publicPath = `/uploads/animals/${filename}`;
  const photoUrl = `${env.PUBLIC_BASE_URL.replace(/\/$/, '')}${publicPath}`;

  return {
    photoUrl,
    photoPublicId: `animals/${filename}`,
  };
}

export async function deleteLocalAsset(publicId: string | null | undefined) {
  if (!publicId) return;
  if (publicId.includes('..') || path.isAbsolute(publicId)) return;

  const absolutePath = path.join(uploadsRoot(), publicId);
  try {
    await fs.unlink(absolutePath);
  } catch {
    // arquivo já ausente ou falha de limpeza — não bloqueia a operação
  }
}

export async function assertValidImageBuffer(buffer: Buffer, size: number) {
  if (size > MAX_BYTES) {
    throw payloadTooLarge();
  }
  const detected = await fromBuffer(buffer);
  if (!detected || !ALLOWED_MIME.has(detected.mime)) {
    throw unsupportedMedia();
  }
}
