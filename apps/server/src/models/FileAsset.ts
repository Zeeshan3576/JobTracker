import mongoose, { Schema } from "mongoose";
import { fileTypes } from "@job-tracker/shared";

export interface FileAssetDocument {
  userId: mongoose.Types.ObjectId;
  type: (typeof fileTypes)[number];
  filename: string;
  cloudinaryPublicId: string;
  url: string;
  createdAt: Date;
}

const fileAssetSchema = new Schema<FileAssetDocument>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: fileTypes, required: true },
  filename: { type: String, required: true },
  cloudinaryPublicId: { type: String, required: true },
  url: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const FileAsset = mongoose.model<FileAssetDocument>(
  "FileAsset",
  fileAssetSchema
);
