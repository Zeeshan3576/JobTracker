import mongoose, { Schema } from "mongoose";

export interface UserDocument {
  name: string;
  email: string;
  passwordHash: string;
  resetPasswordTokenHash?: string | null;
  resetPasswordExpires?: Date | null;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    resetPasswordTokenHash: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null }
  },
  { timestamps: true }
);

export const User = mongoose.model<UserDocument>("User", userSchema);
