import { Router } from 'express';
import {validate} from '../middlewares/validate.js';
import { registerSchema, loginSchema } from '../schemas/auth.schema.js';
import { loginController, registerController } from '../controllers/auth.controller.js';
const authRouter = Router();

authRouter.post('/register', validate(registerSchema), registerController)
authRouter.post('/login', validate(loginSchema), loginController)


export default authRouter;