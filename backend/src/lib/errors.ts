export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'TOO_MANY_REQUESTS'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly statusCode: number,
    public readonly details: unknown[] = [],
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function validationError(message = 'Dados inválidos.', details: unknown[] = []) {
  return new AppError('VALIDATION_ERROR', message, 400, details);
}

export function unauthorized(message = 'Não autenticado.') {
  return new AppError('UNAUTHORIZED', message, 401);
}

export function forbidden(message = 'Acesso negado.') {
  return new AppError('FORBIDDEN', message, 403);
}

export function notFound(message = 'Recurso não encontrado.') {
  return new AppError('NOT_FOUND', message, 404);
}

export function conflict(message = 'Conflito de estado.') {
  return new AppError('CONFLICT', message, 409);
}

export function payloadTooLarge(message = 'Arquivo muito grande.') {
  return new AppError('PAYLOAD_TOO_LARGE', message, 413);
}

export function unsupportedMedia(message = 'Tipo de arquivo não suportado.') {
  return new AppError('UNSUPPORTED_MEDIA_TYPE', message, 415);
}

export function isConcurrencyConflict(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: unknown; message?: unknown };
  return candidate.code === 'P2034' || candidate.code === 'P2002' || candidate.code === '40P01' ||
    (typeof candidate.message === 'string' && /40P01|deadlock detected/i.test(candidate.message));
}
