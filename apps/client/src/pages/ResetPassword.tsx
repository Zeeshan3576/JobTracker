import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema } from "@job-tracker/shared";
import { useForm } from "react-hook-form";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { api } from "../lib/api";

type ResetValues = z.infer<typeof resetPasswordSchema>;

export const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string | null>(null);
  const token = useMemo(() => params.get("token") ?? "", [params]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token }
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    await api.post("/auth/reset-password", values);
    setStatus("Password updated. Redirecting to login...");
    setTimeout(() => navigate("/login"), 1200);
  });

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password for your account.">
      <form onSubmit={onSubmit} className="space-y-4">
        <input type="hidden" value={token} {...register("token")} />
        <div className="space-y-2">
          <Label htmlFor="newPassword">New password</Label>
          <Input id="newPassword" type="password" {...register("newPassword")} />
          {errors.newPassword && (
            <p className="text-xs text-red-500">{errors.newPassword.message}</p>
          )}
        </div>
        {status && <p className="text-xs text-emerald-600">{status}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting || !token}>
          {isSubmitting ? "Updating..." : "Update password"}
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
