import { connectDB, disconnectDB } from "../config/db.js";
import categoryModel from "../models/category.model.js";
import productModel from "../models/product.model.js";
import userModel from "../models/user.model.js";
import orderModel from "../models/order.model.js";
import auditLogModel from "../models/auditLog.model.js";
import stockMovementModel from "../models/stockMovement.model.js";
import settingsModel from "../models/settings.model.js";

await connectDB();

try {
  const models = [
    userModel,
    categoryModel,
    productModel,
    orderModel,
    auditLogModel,
    stockMovementModel,
    settingsModel,
  ];
  const diffs = [];

  for (const Model of models) {
    diffs.push({ Model, ...(await Model.diffIndexes()) });
  }

  for (const { Model, toDrop, toCreate } of diffs) {
    if (toDrop.length) {
      console.warn(
        `Indexes not dropped for ${Model.modelName}; handle separately: ${toDrop.join(", ")}`,
      );
    }

    console.log(
      toCreate.length
        ? `Indexes to create: ${Model.modelName} (${toCreate.length})`
        : `Indexes already up to date: ${Model.modelName}`,
    );
  }

  for (const { Model, toCreate } of diffs) {
    if (toCreate.length) {
      await Model.createIndexes();
      console.log(`Indexes created: ${Model.modelName} (${toCreate.length})`);
    }
  }
} finally {
  await disconnectDB();
}
