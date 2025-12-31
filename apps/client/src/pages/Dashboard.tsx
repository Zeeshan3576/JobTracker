import { useQuery } from "@tanstack/react-query";
import { jobStatuses, type JobActivity } from "@job-tracker/shared";
import { api } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

interface DashboardResponse {
  countsByStatus: Record<string, number>;
  recentActivity: JobActivity[];
}

const statusLabels: Record<string, string> = {
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected"
};

export const DashboardPage = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get<DashboardResponse>("/dashboard/stats")).data
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-ink-900">Your pipeline at a glance</h1>
        <p className="mt-2 text-sm text-ink-500">
          Keep momentum with a clean snapshot of every job stage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {jobStatuses.map((status) => (
          <Card key={status} className="animate-floatIn">
            <CardHeader>
              <CardTitle>{statusLabels[status]}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold text-ink-900">
                {data?.countsByStatus?.[status] ?? 0}
              </p>
              <p className="text-xs text-ink-500">Active roles</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="animate-floatIn">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <p className="text-sm text-ink-500">Loading activity...</p>}
          {isError && <p className="text-sm text-red-500">Failed to load activity.</p>}
          {!isLoading && data?.recentActivity?.length === 0 && (
            <p className="text-sm text-ink-500">No activity yet.</p>
          )}
          <div className="space-y-4">
            {data?.recentActivity?.map((activity) => (
              <div
                key={activity._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-500/10 bg-white/70 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink-900">
                    {activity.job?.company ?? "Job"} · {activity.job?.role ?? ""}
                  </p>
                  <p className="text-xs text-ink-500">
                    {activity.type === "CREATED" && "Job created"}
                    {activity.type === "STATUS_CHANGE" &&
                      `Status: ${activity.fromStatus ?? ""} → ${activity.toStatus ?? ""}`}
                    {activity.type === "UPDATED" && "Job updated"}
                  </p>
                </div>
                <Badge>
                  {new Date(activity.timestamp).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric"
                  })}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
