import AppError from "../utils/AppError.js";
import { env } from "../config/env.js";

export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

// Turns known library errors into AppError so users get clean messages
const normalize = (err) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    const message =
      field === "email"
        ? "An account with this email already exists"
        : `A record with this ${field} already exists`;
    return new AppError(message, 409);
  }

  if (err.name === "ValidationError" && err.errors) {
    const error = new AppError("Validation failed", 400);
    error.errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return error;
  }

  if (err.name === "CastError") return new AppError("Invalid ID", 400);
  if (err.name === "TokenExpiredError")
    return new AppError("Token expired", 401);
  if (err.name === "JsonWebTokenError")
    return new AppError("Invalid token", 401);
  if (err.type === "entity.parse.failed")
    return new AppError("Invalid JSON body", 400);

  return err;
};

export const errorHandler = (err, req, res, next) => {
  const error = normalize(err);
  const statusCode = error.statusCode || 500;

  // Log unexpected errors (never expose them to the user)
  if (!error.isOperational) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: error.isOperational ? error.message : "Something went wrong",
    ...(error.errors && { errors: error.errors }),
    ...(!env.isProduction && !error.isOperational && { stack: error.stack }),
  });
};
