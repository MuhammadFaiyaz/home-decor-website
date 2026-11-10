import { Router } from 'express';
import {
  registerController,
  loginController,
  refreshController,
  logoutController,
  meController,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import {
  loginLimiter,
  registerLimiter,
} from '../middleware/rateLimiter.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  loginValidator,
  registerValidator,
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

export default authRouter;