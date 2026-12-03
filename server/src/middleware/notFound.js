import { notFound } from '../utils/errors.js';

export function notFoundHandler(req, res) {
  const e = notFound(`Route ${req.method} ${req.originalUrl} was not found.`);
  res.status(e.status).json({ success: false, error: { code: e.code, message: e.message } });
}
