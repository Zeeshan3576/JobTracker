import { useMemo } from "react";
import { DndContext, PointerSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { jobStatuses, type Job, type JobStatus } from "@job-tracker/shared";
import { api } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

interface JobsResponse {
  items: Job[];
}

const StatusColumn = ({ status, jobs }: { status: JobStatus; jobs: Job[] }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border border-ink-500/10 bg-white/70 p-4 transition ${
        isOver ? "ring-2 ring-sage-500/40" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-500">{status}</h3>
        <Badge>{jobs.length}</Badge>
      </div>
      <div className="mt-4 space-y-3">
        <SortableContext items={jobs.map((job) => job._id)} strategy={verticalListSortingStrategy}>
          {jobs.map((job) => (
            <SortableJobCard key={job._id} job={job} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

const SortableJobCard = ({ job }: { job: Job }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: job._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab rounded-xl border border-ink-500/10 bg-white px-4 py-3 shadow-sm active:cursor-grabbing"
    >
      <p className="text-sm font-semibold text-ink-900">{job.company}</p>
      <p className="text-xs text-ink-500">{job.role}</p>
      {job.interviewDate && (
        <p className="mt-2 text-xs text-ink-700">
          Interview: {new Date(job.interviewDate).toLocaleDateString()}
        </p>
      )}
    </div>
  );
};

export const JobsKanbanPage = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["jobs", "kanban"],
    queryFn: async () =>
      (
        await api.get<JobsResponse>("/jobs", {
          params: { limit: 100 }
        })
      ).data
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobStatus }) =>
      api.patch(`/jobs/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] })
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const jobs = data?.items ?? [];

  const columns = useMemo(
    () =>
      jobStatuses.reduce<Record<JobStatus, Job[]>>((acc, status) => {
        acc[status] = jobs.filter((job) => job.status === status);
        return acc;
      }, {} as Record<JobStatus, Job[]>),
    [jobs]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink-900">Kanban flow</h1>
        <p className="mt-2 text-sm text-ink-500">
          Drag roles across stages to keep your pipeline accurate.
        </p>
      </div>

      {isLoading && <p className="text-sm text-ink-500">Loading jobs...</p>}

      <DndContext
        sensors={sensors}
        onDragEnd={(event) => {
          const { active, over } = event;
          if (!over) return;

          const activeJob = jobs.find((job) => job._id === active.id);
          if (!activeJob) return;

          let newStatus: JobStatus | undefined;

          if (jobStatuses.includes(over.id as JobStatus)) {
            newStatus = over.id as JobStatus;
          } else {
            const overJob = jobs.find((job) => job._id === over.id);
            newStatus = overJob?.status;
          }

          if (newStatus && newStatus !== activeJob.status) {
            updateMutation.mutate({ id: activeJob._id, status: newStatus });
          }
        }}
      >
        <div className="grid gap-4 md:grid-cols-4">
          {jobStatuses.map((status) => (
            <StatusColumn key={status} status={status} jobs={columns[status]} />
          ))}
        </div>
      </DndContext>
    </div>
  );
};
