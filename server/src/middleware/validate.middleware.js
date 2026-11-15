import AppError from "../utils/AppError.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join("."),
      message: issue.message,
    }));
    const error = new AppError("Validation Error", 400);
    error.errors = errors;
    return next(error);
  }

  // Cleaned values (trimmed, lowercased, coerced, unknown keys removed)
  if (result.data.body !== undefined) req.body = result.data.body;
  req.validated = result.data; // use req.validated.query / .params in controllers
  next();
};
