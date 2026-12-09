function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (process.env.NODE_ENV !== 'test') console.error(error.message);
  const status = error.status ||
    (error.code === 'LIMIT_FILE_SIZE' ? 413 :
      (error.name === 'MulterError' || error.statusCode === 400 ? 400 : 500));
  res.status(status).json({
    message: status === 500 ? 'An unexpected server error occurred' : error.message
  });
}

module.exports = { notFound, errorHandler };
