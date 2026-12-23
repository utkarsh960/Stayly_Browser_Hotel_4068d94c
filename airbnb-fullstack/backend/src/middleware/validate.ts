import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { errors } from '../lib/errors';

type Source = 'body' | 'query' | 'params';

/**
 * Validates one part of the request with a Zod schema and replaces it with the
 * parsed (typed, trimmed, coerced) value so handlers only see clean data.
 */
export function validate<T extends ZodTypeAny>(schema: T, source: Source = 'body'): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      next(errors.badRequest('Validation failed', result.error.flatten()));
      return;
    }
    (req as unknown as Record<Source, unknown>)[source] = result.data;
    next();
  };
}
