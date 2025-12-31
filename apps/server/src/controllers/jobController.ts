import type { Request, Response } from "express";
import { jobCreateSchema, jobQuerySchema, jobUpdateSchema } from "@job-tracker/shared";
import { Job } from "../models/Job.js";
import { JobActivity } from "../models/JobActivity.js";
import { AppError } from "../utils/errors.js";

const allowedSortFields = new Set([
  "createdAt",
  "updatedAt",
  "company",
  "role",
  "status",
  "interviewDate"
]);

export const createJob = async (req: Request, res: Response) => {
  const payload = jobCreateSchema.parse(req.body);

  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const job = await Job.create({
    ...payload,
    userId: req.user.id
  });

  await JobActivity.create({
    userId: req.user.id,
    jobId: job._id,
    type: "CREATED",
    timestamp: new Date(),
    meta: { company: job.company, role: job.role }
  });

  res.status(201).json(job);
};

export const listJobs = async (req: Request, res: Response) => {
  const query = jobQuerySchema.parse(req.query);

  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const page = query.page ?? 1;
  const limit = query.limit ?? 10;

  const filter: Record<string, unknown> = { userId: req.user.id };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.company) {
    filter.company = { $regex: query.company, $options: "i" };
  }

  if (query.q) {
    filter.$or = [
      { company: { $regex: query.q, $options: "i" } },
      { role: { $regex: query.q, $options: "i" } },
      { notes: { $regex: query.q, $options: "i" } }
    ];
  }

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (query.sort) {
    const direction: 1 | -1 = query.sort.startsWith("-") ? -1 : 1;
    const field = query.sort.replace(/^-/, "");
    if (allowedSortFields.has(field)) {
      sort = { [field]: direction };
    }
  }

  const [items, total] = await Promise.all([
    Job.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter)
  ]);

  const totalPages = Math.ceil(total / limit);

  res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages
  });
};

export const getJobById = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const job = await Job.findOne({ _id: req.params.id, userId: req.user.id });
  if (!job) {
    throw new AppError("Job not found", 404);
  }

  res.status(200).json(job);
};

export const updateJob = async (req: Request, res: Response) => {
  const payload = jobUpdateSchema.parse(req.body);

  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const job = await Job.findOne({ _id: req.params.id, userId: req.user.id });
  if (!job) {
    throw new AppError("Job not found", 404);
  }

  const previousStatus = job.status;

  Object.assign(job, payload);
  await job.save();

  if (payload.status && payload.status !== previousStatus) {
    await JobActivity.create({
      userId: req.user.id,
      jobId: job._id,
      type: "STATUS_CHANGE",
      fromStatus: previousStatus,
      toStatus: payload.status,
      timestamp: new Date(),
      meta: { company: job.company, role: job.role }
    });
  }

  res.status(200).json(job);
};

export const deleteJob = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const job = await Job.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!job) {
    throw new AppError("Job not found", 404);
  }

  res.status(204).send();
};
