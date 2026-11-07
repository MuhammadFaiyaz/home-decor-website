import { Router } from 'express';

const router = Router();

router.get("/", (req,res)=> {
  res.json({status: 'ok', message: 'Home Decor API is running' })
})
console.log('Home Decor API is running');
export default router