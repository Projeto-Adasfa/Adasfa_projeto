import { describe, expect, it } from 'vitest';
import { assertValidImageBuffer } from '../modules/media/service';
import { AppError } from '../lib/errors';

describe('media validation', () => {
  it('rejeita buffer inválido com 415', async () => {
    await expect(assertValidImageBuffer(Buffer.from('hello'), 5)).rejects.toMatchObject({
      statusCode: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
    } satisfies Partial<AppError>);
  });

  it('rejeita arquivo grande com 413', async () => {
    const size = 5 * 1024 * 1024 + 1;
    await expect(assertValidImageBuffer(Buffer.alloc(10), size)).rejects.toMatchObject({
      statusCode: 413,
      code: 'PAYLOAD_TOO_LARGE',
    });
  });
});
