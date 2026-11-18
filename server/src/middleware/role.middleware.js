import AppError from "../utils/AppError.js";

// Usage: router.delete('/x', protect, restrictTo('admin'), handler)
export const restrictTo =(...roles)=> (req, res, next) => {
  if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to do this', 403));
    }
  next();
}