function errorHandler(err, _req, res, _next) {
  if (err.isJoi) {
    return res.status(400).json({ message: err.message });
  }

  if (err.isOperational) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
}

module.exports = errorHandler;
