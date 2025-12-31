import { useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema } from "@job-tracker/shared";
import { useForm } from "react-hook-form";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { api } from "../lib/api";

type ForgotValues = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordPage = () => {
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema)
  });

  const onSubmit = handleSubmit(async (values) => {
    setSuccess(null);
    await api.post("/auth/forgot-password", values);
    setSuccess("Check your inbox for a reset link.");
  });

  return (
    <AuthShell title="Reset password" subtitle="We will email you a reset link.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@company.com" {...register("email")} />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>
        {success && <p className="text-xs text-emerald-600">{success}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send reset link"}
        </Button>
      </form>
      <div className="text-xs text-ink-500">
        <Link to="/login" className="font-medium text-ink-900">
          Back to login
        </Link>
      </div>
    </AuthShell>
  );
};
