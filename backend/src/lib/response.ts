import type { Response } from 'express';

export function sendData<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ data });
}

export function sendList<T>(
  res: Response,
  data: T[],
  meta: { page: number; limit: number; total: number },
  status = 200,
) {
  const totalPages = meta.limit > 0 ? Math.ceil(meta.total / meta.limit) : 0;
  return res.status(status).json({
    data,
    meta: {
      page: meta.page,
      limit: meta.limit,
      total: meta.total,
      totalPages,
    },
  });
}

export function sendEmpty(res: Response, status = 204) {
  return res.status(status).send();
}
