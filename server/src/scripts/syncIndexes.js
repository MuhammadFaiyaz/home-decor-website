import { connectDB, disconnectDB } from '../config/db.js';
import categoryModel from '../models/category.model.js';
import productModel from '../models/product.model.js';
import userModel from '../models/user.model.js';


await connectDB();

for (const Model of [userModel, categoryModel, productModel]) {
  await Model.syncIndexes();
  console.log(`Indexes synced: ${Model.modelName}`)
}
await disconnectDB();