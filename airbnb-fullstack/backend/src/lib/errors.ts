export class HttpError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const errors = {
  badRequest: (message: string, details?: unknown) => new HttpError(400, message, details),
  unauthorized: (message = 'Authentication required') => new HttpError(401, message),
  forbidden: (message = 'You do not have permission to perform this action') =>
    new HttpError(403, message),
  notFound: (message = 'Resource not found') => new HttpError(404, message),
  conflict: (message: string) => new HttpError(409, message),
};
