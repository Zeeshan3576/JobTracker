import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable
} from "@tanstack/react-table";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { jobStatuses, type Job } from "@job-tracker/shared";
import { api } from "../lib/api";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";

const jobFormSchema = z.object({
  company: z.string().min(1, "Company is required"),
  role: z.string().min(1, "Role is required"),
  status: z.enum(jobStatuses),
  salaryMin: z.string().optional(),
  salaryMax: z.string().optional(),
  currency: z.string().optional(),
  notes: z.string().optional(),
  location: z.string().optional(),
  jobUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  interviewDate: z.string().optional()
});

type JobFormValues = z.infer<typeof jobFormSchema>;

interface JobsResponse {
  items: Job[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const JobsTablePage = () => {
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("");
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [editing, setEditing] = useState<Job | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["jobs", { q, status, sort, page, limit }],
    queryFn: async () =>
      (
        await api.get<JobsResponse>("/jobs", {
          params: {
            q: q || undefined,
            status: status || undefined,
            sort,
            page,
            limit
          }
        })
      ).data,
    keepPreviousData: true
  });

  const createMutation = useMutation({
    mutationFn: (payload: Partial<Job>) => api.post("/jobs", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Job> }) =>
      api.patch(`/jobs/${id}`, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] })
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/jobs/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] })
  });

  const defaultValues = useMemo<JobFormValues>(
    () =>
      editing
        ? {
            company: editing.company,
            role: editing.role,
            status: editing.status,
            salaryMin: editing.salaryMin ? String(editing.salaryMin) : "",
            salaryMax: editing.salaryMax ? String(editing.salaryMax) : "",
            currency: editing.currency ?? "",
            notes: editing.notes ?? "",
            location: editing.location ?? "",
            jobUrl: editing.jobUrl ?? "",
            interviewDate: editing.interviewDate
              ? new Date(editing.interviewDate).toISOString().slice(0, 10)
              : ""
          }
        : {
            company: "",
            role: "",
            status: "applied",
            salaryMin: "",
            salaryMax: "",
            currency: "",
            notes: "",
            location: "",
            jobUrl: "",
            interviewDate: ""
          },
    [editing]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      company: values.company,
      role: values.role,
      status: values.status,
      salaryMin: values.salaryMin ? Number(values.salaryMin) : null,
      salaryMax: values.salaryMax ? Number(values.salaryMax) : null,
      currency: values.currency || null,
      notes: values.notes || null,
      location: values.location || null,
      jobUrl: values.jobUrl || null,
      interviewDate: values.interviewDate
        ? new Date(values.interviewDate).toISOString()
        : null
    };

    if (editing) {
      await updateMutation.mutateAsync({ id: editing._id, payload });
      setEditing(null);
    } else {
      await createMutation.mutateAsync(payload);
    }

    reset();
  });

  const columns = useMemo<ColumnDef<Job>[]>(
    () => [
      { accessorKey: "company", header: "Company" },
      { accessorKey: "role", header: "Role" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => <Badge>{getValue<string>()}</Badge>
      },
      {
        id: "salary",
        header: "Salary",
        cell: ({ row }) => {
          const { salaryMin, salaryMax, currency } = row.original;
          if (!salaryMin && !salaryMax) return "-";
          return `${currency ?? ""} ${salaryMin ?? ""} - ${salaryMax ?? ""}`.trim();
        }
      },
      {
        accessorKey: "location",
        header: "Location",
        cell: ({ getValue }) => getValue<string>() || "-"
      },
      {
        accessorKey: "interviewDate",
        header: "Interview",
        cell: ({ getValue }) => {
          const value = getValue<string>();
          return value ? new Date(value).toLocaleDateString() : "-";
        }
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditing(row.original)}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteMutation.mutate(row.original._id)}
            >
              Delete
            </Button>
          </div>
        )
      }
    ],
    [deleteMutation]
  );

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink-900">Jobs table</h1>
        <p className="mt-2 text-sm text-ink-500">
          Filter, sort, and update your roles in a structured view.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit job" : "Add job"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input id="company" {...register("company")} />
              {errors.company && <p className="text-xs text-red-500">{errors.company.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Input id="role" {...register("role")} />
              {errors.role && <p className="text-xs text-red-500">{errors.role.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select id="status" {...register("status")}> 
                {jobStatuses.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" {...register("location")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salaryMin">Salary min</Label>
              <Input id="salaryMin" type="number" {...register("salaryMin")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salaryMax">Salary max</Label>
              <Input id="salaryMax" type="number" {...register("salaryMax")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input id="currency" placeholder="USD" {...register("currency")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobUrl">Job URL</Label>
              <Input id="jobUrl" placeholder="https://" {...register("jobUrl")} />
              {errors.jobUrl && <p className="text-xs text-red-500">{errors.jobUrl.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="interviewDate">Interview date</Label>
              <Input id="interviewDate" type="date" {...register("interviewDate")} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...register("notes")} />
            </div>
            <div className="flex items-center gap-3 md:col-span-2">
              <Button type="submit" disabled={isSubmitting}>
                {editing ? "Save changes" : "Add job"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditing(null);
                    reset();
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="Search by company or role"
              value={q}
              onChange={(event) => {
                setPage(1);
                setQ(event.target.value);
              }}
              className="max-w-xs"
            />
            <Select
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              className="max-w-[160px]"
            >
              <option value="">All statuses</option>
              {jobStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="-createdAt">Newest</option>
              <option value="createdAt">Oldest</option>
              <option value="company">Company (A-Z)</option>
              <option value="-company">Company (Z-A)</option>
              <option value="role">Role (A-Z)</option>
              <option value="-role">Role (Z-A)</option>
            </Select>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-ink-500/10">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-ink-900 text-white">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-4 py-3 text-xs font-semibold uppercase">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-ink-500">
                      Loading jobs...
                    </td>
                  </tr>
                )}
                {!isLoading && table.getRowModel().rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-ink-500">
                      No jobs found.
                    </td>
                  </tr>
                )}
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border-t border-ink-500/10 bg-white/80">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-4">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-ink-500">
            <span>
              Page {data?.page ?? 1} of {data?.totalPages ?? 1}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.min(prev + 1, data?.totalPages ?? prev))}
                disabled={page >= (data?.totalPages ?? 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
