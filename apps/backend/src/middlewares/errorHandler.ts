import type { NextFunction, Request, Response } from 'express';

interface HttpError extends Error {
  status?: number;
  details?: unknown;
}

export const errorHandler = (
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = err.status ?? 500;
  const payload: Record<string, unknown> = {
    message: err.message ?? 'Unexpected error'
  };

  if (err.details) {
    payload.details = err.details;
  }

  if (process.env.NODE_ENV !== 'production') {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
};
