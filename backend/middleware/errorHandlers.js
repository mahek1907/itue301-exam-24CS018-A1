function notFound(req, res) { res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` }); }
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'A record with the same unique value already exists.' });
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: Object.values(err.errors).map(error => error.message)
    });
  }
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'A supplied identifier or value is invalid.' });
  if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, 'body')) {
    return res.status(400).json({ success: false, message: 'Request body contains invalid JSON.' });
  }
  res.status(err.statusCode || 500).json({ success: false, message: err.statusCode && err.statusCode < 500 ? err.message : 'Internal server error.' });
}
module.exports = { notFound, errorHandler };
