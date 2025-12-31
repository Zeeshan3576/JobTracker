import type { Request, Response } from "express";
import mongoose from "mongoose";
import { jobStatuses } from "@job-tracker/shared";
import { Job } from "../models/Job.js";
import { JobActivity } from "../models/JobActivity.js";
import { AppError } from "../utils/errors.js";

export const getDashboardStats = async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  const userObjectId = new mongoose.Types.ObjectId(req.user.id);

  const counts = await Job.aggregate([
    { $match: { userId: userObjectId } },
    { $group: { _id: "$status", count: { $sum: 1 } } }
  ]);

  const countsByStatus = jobStatuses.reduce<Record<string, number>>((acc, status) => {
    const found = counts.find((entry) => entry._id === status);
    acc[status] = found ? found.count : 0;
    return acc;
  }, {});

  const recentActivity = await JobActivity.find({ userId: req.user.id })
    .sort({ timestamp: -1 })
    .limit(10)
    .populate("jobId", "company role status");

  const recent = recentActivity.map((activity) => {
    const job = activity.jobId as unknown as
      | { _id: mongoose.Types.ObjectId; company: string; role: string; status: string }
      | undefined;

    return {
      _id: activity._id,
      jobId: job?._id?.toString(),
      type: activity.type,
      fromStatus: activity.fromStatus,
      toStatus: activity.toStatus,
      timestamp: activity.timestamp,
      meta: activity.meta,
      job: job
        ? {
            _id: job._id.toString(),
            company: job.company,
            role: job.role,
            status: job.status
          }
        : null
    };
  });

  res.status(200).json({ countsByStatus, recentActivity: recent });
};
