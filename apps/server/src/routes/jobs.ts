import { Router } from "express";
import {
  createJob,
  deleteJob,
  getJobById,
  listJobs,
  updateJob
} from "../controllers/jobController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(requireAuth);

router.get("/", asyncHandler(listJobs));
router.post("/", asyncHandler(createJob));
router.get("/:id", asyncHandler(getJobById));
router.patch("/:id", asyncHandler(updateJob));
router.delete("/:id", asyncHandler(deleteJob));

export { router as jobsRouter };
