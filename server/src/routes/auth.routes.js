import { Router } from 'express';
import {validate} from '../middleware/validate.middleware.js';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import { loginController, registerController } from '../controllers/auth.controller.js';
const authRouter = Router();

authRouter.post('/register', validate(registerValidator), registerController)
authRouter.post('/login', validate(loginValidator), loginController)


export default authRouter;