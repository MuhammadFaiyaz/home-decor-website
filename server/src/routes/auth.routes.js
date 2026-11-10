import { Router } from 'express';
import {validate} from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiter.middleware.js';

import {
  registerController,
  loginController,
  refreshController,
  logoutController,
  meController,
} from '../controllers/auth.controller.js';

const authRouter = Router();

authRouter.post('/register', registerLimiter, validate(registerValidator), registerController)
authRouter.post('/login', loginLimiter, validate(loginValidator), loginController)
authRouter.post('/refresh', refreshController);
authRouter.post('/logout', logoutController);
authRouter.get('/me', protect, meController);


export default authRouter;