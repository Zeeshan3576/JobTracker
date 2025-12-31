import mongoose, { Schema } from "mongoose";
import { activityTypes, jobStatuses } from "@job-tracker/shared";

export interface JobActivityDocument {
  userId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  type: (typeof activityTypes)[number];
  fromStatus?: (typeof jobStatuses)[number] | null;
  toStatus?: (typeof jobStatuses)[number] | null;
  timestamp: Date;
  meta?: Record<string, unknown> | null;
}

const jobActivitySchema = new Schema<JobActivityDocument>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
  type: { type: String, enum: activityTypes, required: true },
  fromStatus: { type: String, enum: jobStatuses, default: null },
  toStatus: { type: String, enum: jobStatuses, default: null },
  timestamp: { type: Date, default: Date.now },
  meta: { type: Schema.Types.Mixed, default: null }
});

export const JobActivity = mongoose.model<JobActivityDocument>(
  "JobActivity",
  jobActivitySchema
);
