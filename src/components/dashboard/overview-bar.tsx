"use client";

import { Mail } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { cn } from "@/lib/cn";

export function OverviewBar({
  resumeCount,
  stats,
  gmailConnected,
  onNavigate,
}: {
  resumeCount: number;
  stats: {
    total: number;
    applied: number;
    pending: number;
    responseRate: number;
    interviews: number;
  };
  gmailConnected: boolean;
  onNavigate: (tab: "assistant" | "tracker" | "resumes") => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <StatCard
        label="Resume profiles"
        value={resumeCount}
        hint="uploaded"
        accent="brand"
        onClick={() => onNavigate("resumes")}
      />
      <StatCard
        label="Applications"
        value={stats.total}
        hint="tracked"
        onClick={() => onNavigate("tracker")}
      />
      <StatCard
        label="Awaiting reply"
        value={stats.applied + stats.pending}
        hint="open"
        accent="amber"
        onClick={() => onNavigate("tracker")}
      />
      <StatCard
        label="Response rate"
        value={`${stats.responseRate}%`}
        hint="replies + interviews"
        accent="emerald"
        onClick={() => onNavigate("tracker")}
      />
      <div
        className={cn(
          "stat-card col-span-2 flex flex-col justify-center lg:col-span-1",
          gmailConnected ? "border-emerald-500/30" : "border-amber-500/30",
        )}
      >
        <div className="flex items-center gap-2">
          <Mail className={cn("h-4 w-4", gmailConnected ? "text-emerald-500" : "text-amber-500")} />
          <span className="text-[9px] font-black uppercase tracking-widest text-(--muted)">
            Gmail
          </span>
        </div>
        <p className="mt-2 text-xs font-bold">{gmailConnected ? "Connected" : "Not connected"}</p>
        <p className="text-[10px] text-(--muted)">
          {gmailConnected ? "Live send enabled" : "Sign in to send"}
        </p>
      </div>
    </div>
  );
}
