import catchAsync from "../utils/catchAsync.js";
import { getUploadAuth } from "../utils/imagekit.js";

// GET /uploads/auth  (admin)
export const uploadAuthController = catchAsync(async(req,res)=>{
    // Credentials are single use, never let a proxy or browser cache them
  res.set('Cache-Control', 'no-store')
  res.json({success:true, data: getUploadAuth()})
})