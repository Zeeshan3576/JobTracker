import mongoose, { Schema } from "mongoose";
import { jobStatuses } from "@job-tracker/shared";

export interface JobDocument {
  userId: mongoose.Types.ObjectId;
  company: string;
  role: string;
  status: (typeof jobStatuses)[number];
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  notes?: string | null;
  location?: string | null;
  jobUrl?: string | null;
  interviewDate?: Date | null;
}

const jobSchema = new Schema<JobDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    status: { type: String, enum: jobStatuses, required: true },
    salaryMin: { type: Number, default: null },
    salaryMax: { type: Number, default: null },
    currency: { type: String, default: null },
    notes: { type: String, default: null },
    location: { type: String, default: null },
    jobUrl: { type: String, default: null },
    interviewDate: { type: Date, default: null }
  },
  { timestamps: true }
);

export const Job = mongoose.model<JobDocument>("Job", jobSchema);
