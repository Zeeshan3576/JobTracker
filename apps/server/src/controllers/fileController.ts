import type { Request, Response } from "express";
import { fileTypeSchema } from "@job-tracker/shared";
import { FileAsset } from "../models/FileAsset.js";
import { AppError } from "../utils/errors.js";
import { uploadPdfBuffer } from "../utils/uploadPdf.js";
import { cloudinary } from "../config/cloudinary.js";

export const uploadFile = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const payload = fileTypeSchema.parse(req.body);

  if (!req.file) {
    throw new AppError("File is required", 400);
  }

  const uploadResult = await uploadPdfBuffer(req.file.buffer, req.user.id);

  const fileAsset = await FileAsset.create({
    userId: req.user.id,
    type: payload.type,
    filename: req.file.originalname,
    cloudinaryPublicId: uploadResult.public_id,
    url: uploadResult.secure_url,
    createdAt: new Date()
  });

  res.status(201).json(fileAsset);
};

export const listFiles = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const files = await FileAsset.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json(files);
};

export const deleteFile = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const file = await FileAsset.findOne({ _id: req.params.id, userId: req.user.id });
  if (!file) {
    throw new AppError("File not found", 404);
  }

  try {
    await cloudinary.uploader.destroy(file.cloudinaryPublicId, { resource_type: "raw" });
  } catch (_error) {
    // Ignore missing Cloudinary assets and proceed with DB cleanup.
  }

  await file.deleteOne();

  res.status(204).send();
};
