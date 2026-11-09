import { Router } from 'express';
import authRouter from './auth.routes.js';

const router = Router();

router.get("/", (req,res)=> {
  res.json({status: 'ok', message: 'Home Decor API is running' })
})

router.use('/auth', authRouter)
export default router