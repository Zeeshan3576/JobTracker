import type { Request, Response } from "express";
import { z } from "zod";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema
} from "@job-tracker/shared";
import { User } from "../models/User.js";
import { AppError } from "../utils/errors.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signAccessToken } from "../utils/jwt.js";
import { generateResetToken, hashToken } from "../utils/token.js";
import { sendResetEmail } from "../utils/sendEmail.js";
import { env } from "../config/env.js";

const toUserResponse = (user: { _id: string; name: string; email: string }) => ({
  _id: user._id,
  name: user.name,
  email: user.email
});

export const register = async (req: Request, res: Response) => {
  const payload = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: payload.email });
  if (existing) {
    throw new AppError("Email already in use", 400);
  }

  const passwordHash = await hashPassword(payload.password);
  const user = await User.create({
    name: payload.name,
    email: payload.email,
    passwordHash
  });

  const accessToken = signAccessToken(user._id.toString());

  res.status(201).json({
    user: toUserResponse({ _id: user._id.toString(), name: user.name, email: user.email }),
    accessToken
  });
};

export const login = async (req: Request, res: Response) => {
  const payload = loginSchema.parse(req.body);

  const user = await User.findOne({ email: payload.email });
  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const isValid = await verifyPassword(payload.password, user.passwordHash);
  if (!isValid) {
    throw new AppError("Invalid credentials", 401);
  }

  const accessToken = signAccessToken(user._id.toString());

  res.status(200).json({
    user: toUserResponse({ _id: user._id.toString(), name: user.name, email: user.email }),
    accessToken
  });
};

export const logout = async (_req: Request, res: Response) => {
  res.status(204).send();
};

export const me = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const user = await User.findById(req.user.id).select("_id name email");
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }

  res.status(200).json({
    user: toUserResponse({ _id: user._id.toString(), name: user.name, email: user.email })
  });
};

export const forgotPassword = async (req: Request, res: Response) => {
  const payload = forgotPasswordSchema.parse(req.body);

  const user = await User.findOne({ email: payload.email });
  if (user) {
    const { token, hash } = generateResetToken();
    user.resetPasswordTokenHash = hash;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;
    await sendResetEmail(user.email, resetUrl);
  }

  res.status(200).json({ message: "If that email exists, a reset link has been sent." });
};

export const resetPassword = async (req: Request, res: Response) => {
  const payload = resetPasswordSchema.parse(req.body);
  const tokenHash = hashToken(payload.token);

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpires: { $gt: new Date() }
  });

  if (!user) {
    throw new AppError("Reset token is invalid or expired", 400);
  }

  user.passwordHash = await hashPassword(payload.newPassword);
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpires = null;
  await user.save();

  res.status(200).json({ message: "Password updated" });
};

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
