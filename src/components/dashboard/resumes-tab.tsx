"use client";

import { FileText, Upload, Trash2, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { DropZone } from "@/components/dashboard/drop-zone";
import { cn } from "@/lib/cn";
import type { useDashboard } from "@/hooks/use-dashboard";

type Dash = ReturnType<typeof useDashboard>;

const TYPE_COLORS: Record<string, string> = {
  frontend: "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  backend: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  mobile: "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  fullstack: "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  general: "border-(--border) bg-(--muted-bg)",
};

export function ResumesTab({ d }: { d: Dash }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-muted) text-(--brand)">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Resume library</h2>
              <p className="text-[11px] text-(--muted)">One PDF per career track</p>
            </div>
          </div>
          <p className="mb-5 text-[11px] leading-relaxed text-(--muted)">
            Upload frontend, backend, mobile, and fullstack variants. Pursuvo parses skills and
            auto-selects the best match for each job.
          </p>
          <DropZone
            accept="application/pdf"
            label="Drop PDF or click to upload"
            hint="Max 10MB · parsed with AI"
            icon={<Upload className="h-5 w-5" />}
            onFile={d.uploadResumeFile}
          />
          <input
            ref={d.fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={d.handleResumeUpload}
          />
          <Button
            variant="outline"
            className="mt-3 w-full"
            onClick={() => d.fileInputRef.current?.click()}
            disabled={d.loadingResumes}
          >
            Browse files
          </Button>
        </Card>

        <div className="lg:col-span-8">
          {d.loadingResumes ? (
            <Card className="flex min-h-[280px] items-center justify-center p-12">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-(--border) border-t-(--brand)" />
                <p className="text-xs text-(--muted)">Parsing resume…</p>
              </div>
            </Card>
          ) : d.resumes.length === 0 ? (
            <Card>
              <EmptyState
                icon={<FileText className="h-6 w-6" />}
                title="No resumes uploaded"
                description="Add your first PDF to enable intelligent stack matching in the Assistant."
              />
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {d.resumes.map((res) => (
                <Card
                  key={res._id}
                  className="group flex flex-col gap-4 p-5 transition-all hover:border-(--brand)/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-(--border) bg-(--muted-bg)">
                        <FileText className="h-5 w-5 text-(--brand)" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold" title={res.name}>
                          {res.name}
                        </p>
                        <p className="text-[10px] text-(--muted)">
                          {new Date(res.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "shrink-0 capitalize normal-case",
                        TYPE_COLORS[res.type] || TYPE_COLORS.general,
                      )}
                    >
                      {res.type}
                    </Badge>
                  </div>

                  <div>
                    <p className="mb-2 text-[9px] font-black uppercase tracking-wider text-(--muted)">
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(res.skills?.length ? res.skills : ["—"])
                        .slice(0, 8)
                        .map((skill: string, i: number) => (
                          <span
                            key={i}
                            className="rounded-md border border-(--border) bg-(--input-bg) px-2 py-0.5 text-[10px] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      {res.skills?.length > 8 && (
                        <span className="text-[10px] text-(--muted)">
                          +{res.skills.length - 8}
                        </span>
                      )}
                    </div>
                  </div>

                  {res.parsedText && (
                    <p className="line-clamp-2 text-[10px] leading-relaxed text-(--muted)">
                      {res.parsedText.replace(/\s+/g, " ").trim().slice(0, 120)}…
                    </p>
                  )}

                  <div className="flex items-center justify-between border-t border-(--border)/50 pt-3">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Indexed
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-1 text-[10px] hover:text-rose-500"
                      onClick={() => d.deleteResume(res._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
