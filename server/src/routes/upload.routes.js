import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { restrictTo } from '../middleware/role.middleware.js';
import { uploadAuthController } from '../controllers/upload.controller.js';

const uploadRouter = Router();

/**
 * @route   GET /api/v1/uploads/auth
 * @desc    Get signed credentials (valid 10 minutes) to upload an image directly to ImageKit
 * @access  Admin
 * @returns 200 { success, data: { token, expire, signature, publicKey, urlEndpoint } }
 * @errors  401 | 403 | 503 uploads not configured
 */
uploadRouter.get('/auth', protect, restrictTo('admin'), uploadAuthController)

export default uploadRouter;