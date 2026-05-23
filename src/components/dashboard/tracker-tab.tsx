"use client";

import { Briefcase, Search, Eye, Trash2, Mail, FileText, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { cn } from "@/lib/cn";
import type { useDashboard } from "@/hooks/use-dashboard";

type Dash = ReturnType<typeof useDashboard>;

const FILTERS = [
  { id: "all", label: "All" },
  { id: "applied", label: "Applied" },
  { id: "pending", label: "Pending" },
  { id: "replied", label: "Replied" },
  { id: "interview", label: "Interview" },
  { id: "rejected", label: "Rejected" },
] as const;

const statusStyle: Record<string, string> = {
  applied: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  replied: "border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-400",
  interview: "border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  rejected: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

export function TrackerTab({ d }: { d: Dash }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total" value={d.stats.total} accent="brand" />
        <StatCard label="Interviews" value={d.stats.interviews} accent="purple" />
        <StatCard label="Replied" value={d.stats.replied} accent="emerald" />
        <StatCard label="Rejected" value={d.stats.rejected} accent="rose" />
      </div>

      <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--muted)" />
          <Input
            value={d.trackerSearch}
            onChange={(e) => d.setTrackerSearch(e.target.value)}
            placeholder="Search company, role, email…"
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => d.setTrackerFilter(f.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide transition-all cursor-pointer",
                d.trackerFilter === f.id
                  ? "bg-(--brand) text-white shadow-sm"
                  : "bg-(--muted-bg) text-(--muted) hover:text-(--foreground)",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      {d.loadingApplications ? (
        <Card className="p-16">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-(--border) border-t-(--brand)" />
            <p className="text-xs text-(--muted)">Loading applications…</p>
          </div>
        </Card>
      ) : d.filteredApps.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Briefcase className="h-5 w-5" />}
            title="No applications yet"
            description="Sent outreach from the Assistant tab will appear here automatically."
            action={
              <Button variant="brand" size="sm" onClick={() => d.setActiveTab("assistant")}>
                Go to Assistant
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {d.filteredApps.map((app) => (
            <Card
              key={app._id}
              className="group flex flex-col gap-4 p-5 transition-all hover:border-(--brand)/30"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold">{app.role}</h3>
                  <p className="text-xs font-semibold text-(--muted)">{app.company}</p>
                </div>
                <Badge
                  variant="outline"
                  className={cn("shrink-0 capitalize normal-case", statusStyle[app.status])}
                >
                  {app.status}
                </Badge>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex items-center gap-2 text-(--muted)">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-mono">{app.email}</span>
                </div>
                <div className="flex items-center gap-2 text-(--muted)">
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{app.resumeUsed}</span>
                </div>
                <div className="flex items-center gap-2 text-(--muted)">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {new Date(app.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <div className="mt-auto flex items-center gap-2 border-t border-(--border)/50 pt-4">
                <Select value={app.status} onValueChange={(s) => d.handleUpdateStatus(app._id, s)}>
                  <SelectTrigger className="h-8 flex-1 text-[10px] font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="replied">Replied</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => d.setPreviewApp(app)}
                  title="View email"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:text-rose-500"
                  onClick={() => d.deleteApplication(app._id)}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
