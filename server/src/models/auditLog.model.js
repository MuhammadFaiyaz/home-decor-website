import mongoose from "mongoose";

// Who did what and when, for actions that cannot be undone.
// Rows are never edited or deleted.
const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. "product.deleted"
    targetType: { type: String, required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    targetName: String, // kept as text: the target itself may be gone
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    byName: String,
    details: mongoose.Schema.Types.Mixed,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const blockChanges = function () {
  throw new Error("The audit log cannot be changed or deleted");
};
auditLogSchema.pre(
  [
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "replaceOne",
    "findOneAndReplace",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
  ],
  blockChanges,
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ targetType: 1, targetId: 1 });

const auditLogModel = mongoose.model("AuditLog", auditLogSchema);
export default auditLogModel;