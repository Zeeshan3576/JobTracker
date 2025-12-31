import { Router } from "express";
import multer from "multer";
import { deleteFile, listFiles, uploadFile } from "../controllers/fileController.js";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../utils/errors.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.fileMaxSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(new AppError("Only PDF files are allowed", 400));
      return;
    }
    cb(null, true);
  }
});

router.use(requireAuth);

router.post("/", upload.single("file"), asyncHandler(uploadFile));
router.get("/", asyncHandler(listFiles));
router.delete("/:id", asyncHandler(deleteFile));

export { router as filesRouter };
