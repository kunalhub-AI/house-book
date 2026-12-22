export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function badRequest(message, details) {
  return new AppError(message, 400, 'BAD_REQUEST', details);
}

export function unauthorized(message = 'Authentication required') {
  return new AppError(message, 401, 'UNAUTHORIZED');
}

export function forbidden(message = 'You do not have permission to perform this action') {
  return new AppError(message, 403, 'FORBIDDEN');
}

export function notFound(message = 'Resource not found') {
  return new AppError(message, 404, 'NOT_FOUND');
}

export function conflict(message = 'Resource conflict') {
  return new AppError(message, 409, 'CONFLICT');
}

export function sendError(req, res, err) {
  if (res.writableEnded) return;

  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;
  const code = isAppError ? err.code : 'INTERNAL_ERROR';
  const message = isAppError
    ? err.message
    : err instanceof Error
    ? err.message
    : 'An unexpected server error occurred';

  if (statusCode >= 500) {
    console.error(`[ESTATELY API][${req.requestId || 'req'}] ${statusCode} ${code}:`, err);
  }

  const payload = {
    error: message,
    code,
    status: statusCode,
    requestId: req.requestId || undefined,
    ...(isAppError && err.details ? { details: err.details } : {}),
  };

  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}
