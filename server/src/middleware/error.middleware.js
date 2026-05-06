import { ZodError } from 'zod';

export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation failed',
      details: error.issues,
    });
  }

  const status = error.statusCode || res.statusCode || 500;

  return res.status(status).json({
    message: error.message || 'Something went wrong',
    details: error.details,
  });
}
