import {
  signAccessToken,
  signRefreshToken,
  refreshCookieOptions,
} from "../utils/generateTokens.js";
import userModel from "../models/user.model.js";
import { hashToken } from "../models/user.model.js";
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

// Creates tokens, stores the refresh token HASH, sets the cookie
const startSession = async (user, req, res) => {
  const accessToken = signAccessToken(user._id.toString());
  const refreshToken = signRefreshToken(user._id.toString());

  await userModel.updateOne(
    { _id: user._id },
    {
      $push: {
        refreshTokens: {
          tokenHash: hashToken(refreshToken),
          expiresAt: new Date(Date.now() + refreshCookieOptions.maxAge),
          userAgent: req.get("user-agent"),
          ip: req.ip,
        },
      },
    },
  );

  res.cookie('refreshToken', refreshToken, refreshCookieOptions)
  return accessToken
};

export const registerController = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await userModel.findOne({ email });
  if (exists) throw new AppError('An account with this email already exists', 409);

  const user = await userModel.create({ name, email, password });

  // Email verification is added in Step 9
  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user },
  });
})

export const loginController = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email }).select(
    '+password +loginAttempts +lockUntil'
  );

  // Same message for "no user" and "wrong password" so attackers learn nothing
  if (!user || !user.isActive) throw new AppError('Invalid email or password', 401);
  
  if (user.isLocked()) {
    throw new AppError(
      'Account temporarily locked due to too many failed attempts. Try again later.',
      423
    );
  }
    const correct = await user.comparePassword(password);

  if (!correct) {
    const attempts = user.loginAttempts + 1;
    const update = { loginAttempts: attempts };
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      update.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      update.loginAttempts = 0;
    }
    await userModel.updateOne({ _id: user._id }, update);
    throw new AppError('Invalid email or password', 401);
  }

  // Success: reset counters
  if (user.loginAttempts > 0 || user.lockUntil) {
    await userModel.updateOne(
      { _id: user._id },
      { $set: { loginAttempts: 0 }, $unset: { lockUntil: 1 } }
    );
  }

  const accessToken = await startSession(user, req, res);
  res.json({
    success: true,
    data: { user, accessToken },
  });

});
