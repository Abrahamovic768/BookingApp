export function notFound(req, _res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err.code === 11000) {
    status = 409;
    message = "Email already in use";
  }
  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
}
