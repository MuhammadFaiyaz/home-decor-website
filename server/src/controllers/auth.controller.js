import {
  signAccessToken,
  signRefreshToken,
  refreshCookieOptions,
  verifyRefreshToken,
} from "../utils/generateTokens.js";
import userModel from "../models/user.model.js";
import { hashToken } from "../models/user.model.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";
import { sendVerificationEmail } from "../utils/emailTemplates.js";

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

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return accessToken;
};

export const registerController = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await userModel.findOne({ email });
  if (exists)
    throw new AppError("An account with this email already exists", 409);

  const user = await userModel.create({ name, email, password });
  const rawToken = user.createEmailVerificationToken();
  await user.save();

  // Do not fail signup if the email provider is down; user can resend later
  sendVerificationEmail(user, rawToken).catch((err) =>
    console.error("Verification email failed:", err.message),
  );

  // Email verification is added in Step 9
  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: { user },
  });
});

export const loginController = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await userModel
    .findOne({ email })
    .select("+password +loginAttempts +lockUntil");

  // Same message for "no user" and "wrong password" so attackers learn nothing
  if (!user || !user.isActive)
    throw new AppError("Invalid email or password", 401);

  if (user.isLocked()) {
    throw new AppError(
      "Account temporarily locked due to too many failed attempts. Try again later.",
      423,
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
    throw new AppError("Invalid email or password", 401);
  }

  // Success: reset counters
  if (user.loginAttempts > 0 || user.lockUntil) {
    await userModel.updateOne(
      { _id: user._id },
      { $set: { loginAttempts: 0 }, $unset: { lockUntil: 1 } },
    );
  }

  const accessToken = await startSession(user, req, res);
  res.json({
    success: true,
    data: { user, accessToken },
  });
});

const { maxAge, ...clearCookieOptions } = refreshCookieOptions;
export const meController = catchAsync(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user },
  });
});

export const refreshController = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new AppError("No refresh token provided", 401);

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (err) {
    res.clearCookie("refreshToken", clearCookieOptions);
    throw new AppError("Session expired, please log in again", 401);
  }

  const user = await userModel.findById(payload.sub).select("+refreshTokens");
  if (!user || !user.isActive) {
    res.clearCookie("refreshToken", clearCookieOptions);
    throw new AppError("Please log in again", 401);
  }

  const hash = hashToken(token);
  const sesssion = user.refreshTokens.find((t) => t.tokenHash === hash);

  // Valid signature but not in DB: token was already used, possible theft
  if (!sesssion) {
    await userModel.updateOne(
      { _id: user._id },
      { $set: { refreshTokens: [] } },
    );
    res.clearCookie("refreshToken", clearCookieOptions);
    throw new AppError("Session invalid, please log in again", 401);
  }
  // Rotation: remove the used token (and any expired ones), issue a new pair
  await userModel.updateOne(
    { _id: user._id },
    {
      $pull: {
        refreshTokens: {
          $or: [{ tokenHash: hash }, { expiresAt: { $lt: new Date() } }],
        },
      },
    },
  );

  const accessToken = await startSession(user, req, res);
  res.json({
    success: true,
    data: { accessToken },
  });
});

export const logoutController = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await userModel.updateOne(
        { _id: payload.sub },
        { $pull: { refreshTokens: { tokenHash: hashToken(token) } } },
      );
    } catch (err) {
      // Ignore errors, we just want to clear the cookie
    }
    res.clearCookie("refreshToken", refreshCookieOptions);
    res.json({ success: true, message: "Logged out" });
  }
});

export const verifyEmailController = catchAsync()
export const resendVerificationController = catchAsync()
export const forgotPasswordController = catchAsync()
export const resetPasswordController = catchAsync()
