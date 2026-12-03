import { ApiError, duplicateName, duplicateSku, invalidId, internalError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export function errorHandler(err, _req, res, _next) {
  if (res.headersSent) return;

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) },
    });
  }

  if (err && err.name === 'CastError') {
    const e = invalidId(`The value "${err.value}" is not a valid ${err.path || 'id'}.`);
    return res.status(e.status).json({ success: false, error: { code: e.code, message: e.message } });
  }

  if (err && err.name === 'ValidationError') {
    const details = {};
    for (const [field, issue] of Object.entries(err.errors || {})) details[field] = issue.message;
    return res.status(422).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Validation failed.', details },
    });
  }

  if (err && err.code === 11000) {
    const keys = Object.keys(err.keyPattern || err.keyValue || {});
    if (keys.includes('sku')) {
      const e = duplicateSku(err.keyValue?.sku ?? 'unknown');
      return res.status(e.status).json({ success: false, error: { code: e.code, message: e.message, details: e.details } });
    }
    if (keys.includes('name')) {
      const e = duplicateName(err.keyValue?.name ?? 'unknown');
      return res.status(e.status).json({ success: false, error: { code: e.code, message: e.message, details: e.details } });
    }
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON.' },
    });
  }

  const e = internalError();
  if (process.env.NODE_ENV !== 'test') {
    // Log server-side only; never leak stack traces to the client.
    logger.error(err);
  }
  return res.status(e.status).json({ success: false, error: { code: e.code, message: e.message } });
}
