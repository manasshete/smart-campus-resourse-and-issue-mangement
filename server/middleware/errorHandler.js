export function errorHandler(err, _req, res, _next) {
  console.error(err);
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  const details = err.details || [];
  if (!res.headersSent) {
    res.status(status).json({ success: false, error: message, details });
  }
}
