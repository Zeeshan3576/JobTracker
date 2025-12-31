import type { NextFunction, Request, Response } from "express";
import { User } from "../models/User.js";
import { AppError } from "../utils/errors.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    next(new AppError("Unauthorized", 401));
    return;
  }

  const token = header.replace("Bearer ", "");

  try {
    const payload = verifyAccessToken(token);
    const userId = payload.sub as string | undefined;

    if (!userId) {
      next(new AppError("Unauthorized", 401));
      return;
    }

    const user = await User.findById(userId).select("_id");
    if (!user) {
      next(new AppError("Unauthorized", 401));
      return;
    }

    req.user = { id: user._id.toString() };
    next();
  } catch (_error) {
    next(new AppError("Unauthorized", 401));
  }
};
