import { connectDB, disconnectDB } from '../config/db.js';
import categoryModel from '../models/category.model.js';
import productModel from '../models/product.model.js';
import userModel from '../models/user.model.js';
import orderModel from '../models/order.model.js';

await connectDB();

for (const Model of [userModel, categoryModel, productModel, orderModel]) {
  await Model.syncIndexes();
  console.log(`Indexes synced: ${Model.modelName}`)
}
await disconnectDB();