import { jobStatuses } from "@job-tracker/shared";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { FileAsset } from "./models/FileAsset.js";
import { Job } from "./models/Job.js";
import { JobActivity } from "./models/JobActivity.js";
import { User } from "./models/User.js";
import { hashPassword } from "./utils/password.js";

const seed = async () => {
  await connectDb();

  const demoEmail = "demo@jobtracker.dev";
  const demoPassword = "DemoPass123";

  let user = await User.findOne({ email: demoEmail });

  if (!user) {
    const passwordHash = await hashPassword(demoPassword);
    user = await User.create({
      name: "Demo User",
      email: demoEmail,
      passwordHash
    });
  }

  await Promise.all([
    Job.deleteMany({ userId: user._id }),
    JobActivity.deleteMany({ userId: user._id }),
    FileAsset.deleteMany({ userId: user._id })
  ]);

  const jobs = await Job.insertMany([
    {
      userId: user._id,
      company: "Acme Corp",
      role: "Frontend Engineer",
      status: jobStatuses[0],
      salaryMin: 90000,
      salaryMax: 120000,
      currency: "USD",
      location: "Remote",
      jobUrl: "https://example.com/jobs/frontend",
      notes: "Reached out to recruiter"
    },
    {
      userId: user._id,
      company: "Nimbus Labs",
      role: "Full-stack Engineer",
      status: jobStatuses[1],
      salaryMin: 110000,
      salaryMax: 140000,
      currency: "USD",
      location: "New York, NY",
      interviewDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    },
    {
      userId: user._id,
      company: "Orbit Ventures",
      role: "Backend Engineer",
      status: jobStatuses[2],
      salaryMin: 125000,
      salaryMax: 160000,
      currency: "USD",
      location: "Austin, TX"
    },
    {
      userId: user._id,
      company: "Helio Systems",
      role: "Platform Engineer",
      status: jobStatuses[3],
      salaryMin: 100000,
      salaryMax: 130000,
      currency: "USD",
      location: "Remote"
    }
  ]);

  await JobActivity.insertMany(
    jobs.map((job) => ({
      userId: user._id,
      jobId: job._id,
      type: "CREATED",
      timestamp: job.createdAt,
      meta: { seeded: true }
    }))
  );

  await FileAsset.insertMany([
    {
      userId: user._id,
      type: "resume",
      filename: "demo-resume.pdf",
      cloudinaryPublicId: "seed/demo-resume",
      url: "https://res.cloudinary.com/demo/raw/upload/v1/sample.pdf",
      createdAt: new Date()
    },
    {
      userId: user._id,
      type: "cover_letter",
      filename: "demo-cover-letter.pdf",
      cloudinaryPublicId: "seed/demo-cover-letter",
      url: "https://res.cloudinary.com/demo/raw/upload/v1/sample.pdf",
      createdAt: new Date()
    }
  ]);

  // eslint-disable-next-line no-console
  console.log("Seed complete");
  // eslint-disable-next-line no-console
  console.log(`Demo credentials: ${demoEmail} / ${demoPassword}`);
  // eslint-disable-next-line no-console
  console.log(`MongoDB: ${env.MONGODB_URI}`);

  process.exit(0);
};

seed().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
