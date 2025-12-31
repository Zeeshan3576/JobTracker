import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fileTypes, type FileAsset } from "@job-tracker/shared";
import { api } from "../lib/api";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Select } from "../components/ui/select";

export const FilesPage = () => {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState("resume");

  const { data, isLoading } = useQuery({
    queryKey: ["files"],
    queryFn: async () => (await api.get<FileAsset[]>("/files")).data
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) return;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      await api.post("/files", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
    },
    onSuccess: () => {
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ["files"] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/files/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["files"] })
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink-900">Files</h1>
        <p className="mt-2 text-sm text-ink-500">
          Store resumes and cover letters in one secure library.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload PDF</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select id="type" value={type} onChange={(event) => setType(event.target.value)}>
              {fileTypes.map((item) => (
                <option key={item} value={item}>
                  {item.replace("_", " ")}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="file">PDF file</Label>
            <input
              id="file"
              type="file"
              accept="application/pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </div>
          <Button onClick={() => uploadMutation.mutate()} disabled={!file || uploadMutation.isPending}>
            {uploadMutation.isPending ? "Uploading..." : "Upload file"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stored files</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <p className="text-sm text-ink-500">Loading files...</p>}
          {!isLoading && (!data || data.length === 0) && (
            <p className="text-sm text-ink-500">No files uploaded yet.</p>
          )}
          <div className="space-y-3">
            {data?.map((asset) => (
              <div
                key={asset._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-500/10 bg-white/80 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-900">{asset.filename}</p>
                  <p className="text-xs text-ink-500">
                    {asset.type.replace("_", " ")} · {new Date(asset.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-ink-700 hover:text-ink-900"
                  >
                    View
                  </a>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(asset._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
