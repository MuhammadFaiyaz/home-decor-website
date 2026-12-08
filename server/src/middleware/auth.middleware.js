import { verifyAccessToken } from "../utils/generateTokens.js";
import userModel from "../models/user.model.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";

// Shared by protect and optionalAuth: returns the user or throws 401
const authenticate = async (header) => {
  if (!header?.startsWith("Bearer ")) {
    throw new AppError("Please log in to continue", 401);
  }

  const token = header.split(" ")[1];
  const payload = verifyAccessToken(token); // throws if invalid or expired

  const user = await userModel
    .findById(payload.sub)
    .select("+passwordChangedAt");
  if (!user || !user.isActive) {
    throw new AppError("Please log in to continue", 401);
  }

  if (
    user.passwordChangedAt &&
    payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)
  ) {
    throw new AppError("Password changed recently, please log in again", 401);
  }

  return user;
};

export const protect = catchAsync(async (req, res, next) => {
  req.user = await authenticate(req.headers.authorization);
  next();
});

// No token: continue as a guest. A token that is present but bad still returns
// 401, so the axios interceptor can refresh it. Otherwise a logged-in shopper's
// order would silently be saved as a guest order.
export const optionalAuth = catchAsync(async (req, res, next) => {
  if (req.headers.authorization) {
    req.user = await authenticate(req.headers.authorization);
  }
  next();
});
