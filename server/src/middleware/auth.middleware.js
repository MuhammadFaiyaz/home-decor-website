import { verifyAccessToken } from "../utils/generateTokens.js";
import userModel from "../models/user.model.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";

export const protect = catchAsync(async (req, res, next) => {
  const header = req.headers.authorization;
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

  req.user = user;
  next();
});
