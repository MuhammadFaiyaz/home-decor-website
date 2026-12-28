import { Router } from 'express';
import authRouter from './auth.routes.js';
import categoryRouter from './category.routes.js';
import productRouter from './product.routes.js';
import uploadRouter from './upload.routes.js';
import cartRouter from "./cart.routes.js";
import orderRouter from "./order.routes.js";
import inventoryRouter from './inventory.routes.js';
import reportRouter from './report.routes.js';
import couponRouter from './coupon.routes.js';
import settingsRouter from './settings.routes.js';

const router = Router();

router.get("/", (req,res)=> {
  res.json({status: 'ok', message: 'PURON API is running' })
})

router.use('/auth', authRouter)
router.use('/categories', categoryRouter);
router.use('/products', productRouter);
router.use('/uploads', uploadRouter);
router.use("/cart", cartRouter);
router.use("/orders", orderRouter);
router.use("/inventory", inventoryRouter);
router.use("/reports", reportRouter);
router.use("/coupons", couponRouter);
router.use("/settings", settingsRouter);
export default router