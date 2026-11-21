import { Router } from 'express';
import {
  registerController,
  loginController,
  refreshController,
  logoutController,
  meController,
  verifyEmailController,
  resendVerificationController,
  forgotPasswordController,
  resetPasswordController
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import {
  emailLimiter,
  loginLimiter,
  registerLimiter,
} from '../middleware/rateLimiter.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  loginValidator,
  registerValidator,
  verifyEmailValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/auth.validator.js';

const authRouter = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Create a new user account
 * @access  Public
 * @limit   10 requests per hour per IP
 * @body    { name: string, email: string, password: string }
 * @returns 201 { success, message, data: { user } }
 * @errors  400 validation failed | 409 email already exists | 429 too many requests
 */
authRouter.post(
  '/register',
  registerLimiter,
  validate(registerValidator),
  registerController
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user, return access token and set refresh token cookie
 * @access  Public
 * @limit   10 requests per 15 minutes per IP (plus account lock after 5 failures)
 * @body    { email: string, password: string }
 * @returns 200 { success, data: { user, accessToken } } + httpOnly refreshToken cookie
 * @errors  400 validation failed | 401 invalid credentials | 423 account locked | 429 too many requests
 */
authRouter.post(
  '/login',
  loginLimiter,
  validate(loginValidator),
  loginController
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Issue a new access token and rotate the refresh token
 * @access  Public (requires valid refreshToken cookie)
 * @returns 200 { success, data: { accessToken } } + new refreshToken cookie
 * @errors  401 missing, expired or reused refresh token (reuse revokes all sessions)
 */
authRouter.post('/refresh', refreshController);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Revoke the current session and clear the refresh token cookie
 * @access  Public (safe to call without a session)
 * @returns 200 { success, message }
 */
authRouter.post('/logout', logoutController);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get the currently logged-in user
 * @access  Private (Authorization: Bearer <accessToken>)
 * @returns 200 { success, data: { user } }
 * @errors  401 missing, invalid or expired access token
 */
authRouter.get('/me', protect, meController);


/**
 * @route   POST /api/v1/auth/verify-email
 * @desc    Confirm email with the token from the verification link
 * @access  Public
 * @body    { token: string }
 * @errors  400 invalid or expired token
 */
authRouter.post('/verify-email', validate(verifyEmailValidator), verifyEmailController)

/**
 * @route   POST /api/v1/auth/resend-verification
 * @desc    Send a fresh verification email
 * @access  Private
 * @limit   5 per hour per IP
 * @errors  400 already verified | 429 too many requests
 */
authRouter.post('/resend-verification', emailLimiter, protect, resendVerificationController)

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Email a password reset link (same response whether or not the account exists)
 * @access  Public
 * @limit   5 per hour per IP
 * @body    { email: string }
 */
authRouter.post('/forgot-password', emailLimiter, validate(forgotPasswordValidator), forgotPasswordController)

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Set a new password with the token from the reset link; logs out all devices
 * @access  Public
 * @body    { token: string, password: string }
 * @errors  400 invalid or expired token
 */
authRouter.post('/reset-password', validate(resetPasswordValidator), resetPasswordController)
export default authRouter;