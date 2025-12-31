import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../config/cloudinary.js";

export const uploadPdfBuffer = (buffer: Buffer, userId: string) =>
  new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        folder: `job-tracker/${userId}`
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Upload failed"));
          return;
        }
        resolve(result);
      }
    );

    stream.end(buffer);
  });
