import type { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: "Validation error",
      issues: err.errors
    });
    return;
  }

  if (err instanceof MulterError) {
    res.status(400).json({ message: err.message });
    return;
  }

  const status = err instanceof AppError ? err.status : 500;
  const message = err.message || "Server error";

  if (status >= 500) {
    logger.error(err);
  }

  res.status(status).json({ message });
};
