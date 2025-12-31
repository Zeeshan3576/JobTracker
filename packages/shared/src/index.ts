import { z } from "zod";

export const jobStatuses = ["applied", "interview", "offer", "rejected"] as const;
export type JobStatus = (typeof jobStatuses)[number];

export const activityTypes = ["CREATED", "STATUS_CHANGE", "UPDATED"] as const;
export type ActivityType = (typeof activityTypes)[number];

export const fileTypes = ["resume", "cover_letter"] as const;
export type FileType = (typeof fileTypes)[number];

export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Job {
  _id: string;
  userId: string;
  company: string;
  role: string;
  status: JobStatus;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  notes?: string | null;
  location?: string | null;
  jobUrl?: string | null;
  interviewDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobActivity {
  _id: string;
  userId: string;
  jobId: string;
  type: ActivityType;
  fromStatus?: JobStatus | null;
  toStatus?: JobStatus | null;
  timestamp: string;
  meta?: Record<string, unknown> | null;
  job?: {
    _id: string;
    company: string;
    role: string;
    status: JobStatus;
  } | null;
}

export interface FileAsset {
  _id: string;
  userId: string;
  type: FileType;
  filename: string;
  cloudinaryPublicId: string;
  url: string;
  createdAt: string;
}

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const forgotPasswordSchema = z.object({
  email: z.string().email()
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters")
});

export const jobCreateSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  status: z.enum(jobStatuses),
  salaryMin: z.number().min(0).optional().nullable(),
  salaryMax: z.number().min(0).optional().nullable(),
  currency: z.string().min(1).optional().nullable(),
  notes: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  jobUrl: z.string().url().optional().nullable(),
  interviewDate: z.string().datetime().optional().nullable()
});

export const jobUpdateSchema = jobCreateSchema.partial();

export const jobQuerySchema = z.object({
  q: z.string().optional(),
  status: z.enum(jobStatuses).optional(),
  company: z.string().optional(),
  sort: z.string().optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional()
});

export const fileTypeSchema = z.object({
  type: z.enum(fileTypes)
});
