import { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  logger.error('Unhandled API error', err.message);
  res.status(500).json({
    error: 'Internal tactical server error',
    message: process.env.NODE_ENV === 'production' ? undefined : err.message,
  });
}
