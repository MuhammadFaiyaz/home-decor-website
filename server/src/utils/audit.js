import auditLogModel from "../models/auditLog.model.js";

// Like the stock history: a failed log write must not undo the action itself
export const writeAudit = async (entry) => {
  try {
    await auditLogModel.create(entry);
  } catch (err) {
    console.error("Audit log was not saved:", err);
  }
};