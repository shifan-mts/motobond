import { validationError } from '../utils/errors.js';

/**
 * Validate a request part against a zod schema. On failure throws the standard
 * 422 VALIDATION_ERROR with a field -> message map.
 */
export function validate(schema, source = 'body') {
  return function validateMiddleware(req, _res, next) {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = {};
      for (const issue of result.error.issues) {
        const key = issue.path.length ? issue.path.join('.') : '_';
        if (!details[key]) details[key] = issue.message;
      }
      return next(validationError(details));
    }
    req[source] = result.data;
    return next();
  };
}
