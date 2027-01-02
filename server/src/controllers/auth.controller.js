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
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../utils/emailTemplates.js";
import { deleteImages, uploadBuffer } from "../utils/imagekit.js";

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

  const user = new userModel({ name, email, password });
  const rawToken = user.createEmailVerificationToken();
  await user.save();

  // Do not fail signup if the email provider is down; user can resend later
  sendVerificationEmail(user, rawToken).catch((err) =>
    console.error("Verification email failed:", err.message),
  );

  res.status(201).json({
    success: true,
    message: "Account created. Please check your email to verify it.",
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

  const user = await userModel
    .findById(payload.sub)
    .select("+refreshTokens +passwordChangedAt");
  if (!user || !user.isActive) {
    res.clearCookie("refreshToken", clearCookieOptions);
    throw new AppError("Please log in again", 401);
  }

  // Older than the last password change: sign out this device only.
  // Without this it would look like token reuse and end every session.
  if (
    user.passwordChangedAt &&
    payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)
  ) {
    res.clearCookie("refreshToken", clearCookieOptions);
    throw new AppError("Password changed, please log in again", 401);
  }

  const hash = hashToken(token);
  const session = user.refreshTokens.find((t) => t.tokenHash === hash);

  // Valid signature but not in DB: token was already used, possible theft
  if (!session) {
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
  }
  res.clearCookie("refreshToken", refreshCookieOptions);
  res.json({ success: true, message: "Logged out" });
});

// POST /auth/verify-email  { token }
export const verifyEmailController = catchAsync(async (req, res) => {
  const user = await userModel
    .findOne({
      emailVerificationToken: hashToken(req.body.token),
      emailVerificationExpires: { $gt: new Date() },
    })
    .select("+emailVerificationToken +emailVerificationExpires");

  if (!user)
    throw new AppError("Verification link is invalid or has expired", 400);

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  res.json({ success: true, message: "Email verified" });
});

// POST /auth/resend-verification  (logged in)
export const resendVerificationController = catchAsync(async (req, res) => {
  const user = req.user;
  if (user.isVerified) throw new AppError("Email is already verified", 400);

  const rawToken = user.createEmailVerificationToken();
  await user.save();

  await sendVerificationEmail(user, rawToken);
  res.json({ success: true, message: "Verification email sent" });
});

const FORGOT_MESSAGE =
  "If an account exists for that email, a reset link has been sent.";

// POST /auth/forgot-password  { email }
export const forgotPasswordController = catchAsync(async (req, res) => {
  const user = await userModel.findOne({
    email: req.body.email,
    isActive: true,
  });
  if (user) {
    const rawToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    await sendPasswordResetEmail(user, rawToken).catch((err) =>
      console.error("Password reset email failed:", err.message),
    );
  }
  // Same answer whether or not the account exists
  res.json({ success: true, message: FORGOT_MESSAGE });
});

// POST /auth/reset-password  { token, password }
export const resetPasswordController = catchAsync(async (req, res) => {
  const { token, password } = req.body;

  const user = await userModel
    .findOne({
      passwordResetToken: hashToken(token),
      passwordResetExpires: { $gt: new Date() },
    })
    .select(
      "+passwordResetToken +passwordResetExpires +refreshTokens +loginAttempts +lockUntil",
    );
  if (!user) throw new AppError("Reset link is invalid or has expired", 400);

  user.password = password; // plain here, pre('save') hashes it
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokens = []; // log out every device
  user.loginAttempts = 0;
  user.lockUntil = undefined;
  user.isVerified = true; // they proved they own this inbox
  await user.save(); // .save(), never findOneAndUpdate (our block hook)
  
  res.clearCookie("refreshToken", clearCookieOptions);
  res.json({ success: true, message: "Password updated. Please log in." });
});

// PATCH /auth/me  { name }
export const updateProfileController = catchAsync(async (req, res) => {
  const user = req.user;
  user.name = req.body.name;
  await user.save();

  res.json({ success: true, data: { user } });
});

// POST /auth/change-password  { currentPassword, password }
export const changePasswordController = catchAsync(async (req, res) => {
  const { currentPassword, password } = req.body;

  const user = await userModel
    .findById(req.user._id)
    .select("+password +refreshTokens");

  if (!(await user.comparePassword(currentPassword))) {
    // 400, not 401: a 401 would make the client try to refresh the session
    const error = new AppError("Current password is incorrect", 400);
    error.errors = [
      { field: "currentPassword", message: "Current password is incorrect" },
    ];
    throw error;
  }

  user.password = password; // pre('save') hashes it
  user.refreshTokens = []; // log out every device
  await user.save();

  // A fresh session keeps this device logged in
  const accessToken = await startSession(user, req, res);
  res.json({ success: true, data: { accessToken } });
});

// PUT /auth/me/avatar  (raw JPEG body)
export const uploadAvatarController = catchAsync(async (req, res) => {
  const file = req.body;
  const isJpeg =
    Buffer.isBuffer(file) &&
    file.length > 3 &&
    file[0] === 0xff &&
    file[1] === 0xd8 &&
    file[2] === 0xff;
  if (!isJpeg) throw new AppError("Upload a valid image", 400);

  const user = req.user;
  const oldId = user.avatar?.publicId;

  user.avatar = await uploadBuffer(file, `${user._id}.jpg`, "/avatars");
  await user.save();
  if (oldId) void deleteImages([oldId]);

  res.json({ success: true, data: { user } });
});

// DELETE /auth/me/avatar
export const removeAvatarController = catchAsync(async (req, res) => {
  const user = req.user;
  const oldId = user.avatar?.publicId;

  user.avatar = undefined;
  await user.save();
  if (oldId) void deleteImages([oldId]);

  res.json({ success: true, data: { user } });
});