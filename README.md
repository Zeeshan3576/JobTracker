# Job Tracker + Resume Manager

Production-style MERN + TypeScript monorepo for tracking job applications and managing resume files.

## Stack
- Frontend: Vite + React + TypeScript, React Router, React Query, React Hook Form, Tailwind, shadcn/ui-style components
- Backend: Express + TypeScript, Mongoose, JWT, Zod, bcrypt, rate limiting, Nodemailer, Cloudinary
- Shared: Zod schemas + TypeScript types

## Monorepo Structure
- `apps/client` — Vite React app
- `apps/server` — Express API
- `packages/shared` — shared types + validation

## Local Setup
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Configure environment variables:
   ```bash
   cp apps/server/.env.example apps/server/.env
   cp apps/client/.env.example apps/client/.env
   ```
3. Start dev servers:
   ```bash
   pnpm dev
   ```

The API runs on `http://localhost:4000` and the client on `http://localhost:5173` by default.

## Seed Demo Data
Create a demo user with sample jobs and file records:
```bash
pnpm seed
```

Demo credentials:
- Email: `demo@jobtracker.dev`
- Password: `DemoPass123`

## Environment Variables
### Server (`apps/server/.env`)
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `FILE_MAX_SIZE_MB`

### Client (`apps/client/.env`)
- `VITE_API_URL`

## Scripts
- `pnpm dev` — run client + server
- `pnpm build` — build all packages
- `pnpm lint` — lint all packages
- `pnpm seed` — seed demo user + sample jobs/files

## Deployment Notes
### MongoDB Atlas
Create a cluster and use its connection string for `MONGODB_URI`.

### Render (API)
- Root directory: repo root
- Build command: `pnpm install --frozen-lockfile`
- Start command: `pnpm --filter @job-tracker/server start`
- Environment variables: copy `apps/server/.env.example` and provide real values
- Ensure `CLIENT_URL` is your Netlify domain

### Netlify (Client)
- Base directory: `apps/client`
- Build command: `pnpm install --frozen-lockfile && pnpm build`
- Publish directory: `dist`
- Set `VITE_API_URL` to your Render API URL (e.g. `https://your-api.onrender.com/api`)

## API Summary
- Auth: register/login/logout/me + forgot/reset password
- Jobs: CRUD with search/filter/sort/pagination
- Dashboard: stats + recent activity
- Files: upload/list/delete PDFs via Cloudinary

## Notes
- Password reset emails are sent through the configured SMTP server.
- Cloudinary uses `resource_type: raw` for PDF uploads.
