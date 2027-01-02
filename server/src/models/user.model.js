import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const SALT_ROUNDS = 12;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 3,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    avatar: {
      url: { type: String },
      publicId: { type: String }, // ImageKit file id, needed to delete it
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    // Sessions: only hashes of refresh tokens are stored
    refreshTokens: {
      type: [
        {
          tokenHash: { type: String, required: true },
          expiresAt: { type: Date, required: true },
          userAgent: String,
          ip: String,
          createdAt: { type: Date, default: Date.now },
        },
      ],
      select: false,
    },

    // Email verification and password reset (hashed, with expiry)
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date, select: false },

    // Brute-force protection
    loginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
  },
  { timestamps: true },
);

// Hash the password whenever it is new or changed
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

const blockPasswordInQueryUpdates = function () {
  const update = this.getUpdate() || {}
  if(update.password||update.$set?.password){
    throw new Error('Use document.save() to change the password');
  }
}

userSchema.pre(['updateOne','updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace'], blockPasswordInQueryUpdates);

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Returns the RAW token (to email), stores only the hash
userSchema.methods.createEmailVerificationToken = function () {
  const raw = crypto.randomBytes(32).toString("hex");
  this.emailVerificationToken = hashToken(raw);
  this.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return raw;
};

userSchema.methods.createPasswordResetToken = function () {
  const raw = crypto.randomBytes(32).toString("hex");
  this.passwordResetToken = hashToken(raw);
  this.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 min
  return raw;
};

userSchema.methods.isLocked = function () {
  return Boolean(this.lockUntil && this.lockUntil > Date.now());
};

// Safety net: strip sensitive fields from any JSON output
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    const sensitiveFields = [
      "password",
      "refreshTokens",
      "emailVerificationToken",
      "emailVerificationExpires",
      "passwordResetToken",
      "passwordResetExpires",
      "passwordChangedAt",
      "loginAttempts",
      "lockUntil",
      "__v",
    ];

    for (const field of sensitiveFields) {
      delete ret[field];
    }
    return ret;
  },
});

const userModel = mongoose.model("User", userSchema);
export { hashToken };
export default userModel;