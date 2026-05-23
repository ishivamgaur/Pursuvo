"use client";

import {
  Activity,
  Send,
  RefreshCw,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ImageIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea, Label } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkflowSteps } from "@/components/layout/workflow-steps";
import { DropZone } from "@/components/dashboard/drop-zone";
import { MatchRing } from "@/components/dashboard/match-ring";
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

const TONES = ["casual", "professional", "direct"] as const;
const LENGTHS = ["short", "detailed"] as const;

export function AssistantTab({ d }: { d: Dash }) {
  const hasOutput = !!d.extractedJob;

  return (
    <div className="space-y-6">
      <Card className="border-(--border)/50 p-5 md:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold">Application pipeline</h2>
            <p className="text-[11px] text-(--muted)">
              Paste a job → match resume → review email → send via Gmail
            </p>
          </div>
          {hasOutput && (
            <Button variant="outline" size="sm" onClick={d.resetWorkflow} className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" /> New application
            </Button>
          )}
        </div>
        <WorkflowSteps activeStep={d.workflowActiveStep} compact />
      </Card>

      {/* Mobile panel toggle */}
      <div className="flex gap-2 lg:hidden">
        {(["input", "output"] as const).map((panel) => (
          <button
            key={panel}
            type="button"
            onClick={() => d.setAssistantPanel(panel)}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-bold capitalize transition-all cursor-pointer",
              d.assistantPanel === panel
                ? "bg-(--brand) text-white"
                : "bg-(--muted-bg) text-(--muted)",
            )}
          >
            {panel === "input" ? "1. Job input" : "2. Review & send"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* INPUT — 5/12 */}
        <div
          className={cn(
            "space-y-5 lg:col-span-5",
            d.assistantPanel !== "input" && "hidden lg:block",
          )}
        >
          <Card className="space-y-5 p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-(--brand)">
                  Step 2
                </span>
                <h3 className="text-sm font-bold">Job opportunity</h3>
              </div>
              {d.resumes.length === 0 && (
                <Badge variant="brand" className="normal-case text-[10px]">
                  Demo resumes
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label>Description or recruiter message</Label>
              <Textarea
                value={d.jobInput}
                onChange={(e) => d.setJobInput(e.target.value)}
                placeholder="Paste LinkedIn post, Telegram forward, WhatsApp message…"
                className="min-h-[160px]"
              />
              <p className="text-[10px] text-(--muted)">{d.jobInput.length} characters</p>
            </div>

            <div className="space-y-2">
              <Label>Screenshot (optional)</Label>
              {d.screenshotBase64 ? (
                <DropZone
                  accept="image/*"
                  label=""
                  hint=""
                  onFile={d.loadScreenshot}
                  preview={
                    <>
                      <img
                        src={d.screenshotBase64}
                        alt="Job screenshot"
                        className="h-14 w-14 rounded-lg object-cover border border-(--border)"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold">{d.screenshotName}</p>
                        <p className="text-[10px] text-(--muted)">Gemini OCR ready</p>
                      </div>
                    </>
                  }
                  onClear={() => {
                    d.setScreenshotBase64(null);
                    d.setScreenshotName(null);
                  }}
                />
              ) : (
                <DropZone
                  accept="image/*"
                  label="Drop screenshot or click to upload"
                  hint="PNG, JPG — extracts role, email, stack"
                  icon={<ImageIcon className="h-5 w-5" />}
                  onFile={d.loadScreenshot}
                />
              )}
            </div>

            <Button
              onClick={d.processJobInput}
              disabled={d.processingJob}
              variant="brand"
              className="w-full gap-2"
              size="lg"
            >
              {d.processingJob ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" /> Extracting…
                </>
              ) : (
                <>
                  <Activity className="h-4 w-4" /> Parse & match resume
                </>
              )}
            </Button>
          </Card>

          {!hasOutput && !d.processingJob && (
            <Card className="p-6">
              <EmptyState
                icon={<Sparkles className="h-5 w-5" />}
                title="Ready when you are"
                description="Add a job post on the left. Pursuvo will extract details, pick your best resume, and draft outreach."
              />
            </Card>
          )}

          {d.processingJob && (
            <Card className="flat-scanner flex min-h-[140px] flex-col items-center justify-center gap-3 p-6">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-(--border) border-t-(--brand)" />
              <p className="text-xs font-bold">AI extraction in progress…</p>
            </Card>
          )}
        </div>

        {/* OUTPUT — 7/12 */}
        <div
          className={cn(
            "space-y-5 lg:col-span-7",
            d.assistantPanel !== "output" && "hidden lg:block",
          )}
        >
          {!hasOutput && !d.processingJob && (
            <Card className="flex min-h-[320px] items-center justify-center p-8 lg:min-h-[480px]">
              <EmptyState
                icon={<Activity className="h-6 w-6 text-(--brand)" />}
                title="Results appear here"
                description="After parsing, you'll edit extracted fields, confirm the resume match, and send your email."
              />
            </Card>
          )}

          {hasOutput && d.extractedJob && (
            <div className="animate-fadeIn space-y-5">
              {/* Extracted */}
              <Card className="p-6">
                <span className="text-[10px] font-black uppercase tracking-widest text-(--brand)">
                  Step 3 — Extracted
                </span>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={d.extractedJob.role}
                      onChange={(e) =>
                        d.setExtractedJob({ ...d.extractedJob, role: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Company</Label>
                    <Input
                      value={d.extractedJob.company}
                      onChange={(e) =>
                        d.setExtractedJob({ ...d.extractedJob, company: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Recruiter email</Label>
                    <Input
                      type="email"
                      value={d.extractedJob.email}
                      onChange={(e) =>
                        d.setExtractedJob({ ...d.extractedJob, email: e.target.value })
                      }
                      className="mt-1 font-mono"
                    />
                  </div>
                  <div>
                    <Label>Experience</Label>
                    <Input
                      value={d.extractedJob.experienceLevel}
                      onChange={(e) =>
                        d.setExtractedJob({
                          ...d.extractedJob,
                          experienceLevel: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Label>Tech stack</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {d.extractedJob.techStack?.map((tech: string, i: number) => (
                      <Badge key={i} variant="secondary" className="normal-case">
                        {tech}
                      </Badge>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1 rounded-full"
                      onClick={() => {
                        const t = prompt("Add technology:");
                        if (t)
                          d.setExtractedJob({
                            ...d.extractedJob,
                            techStack: [...(d.extractedJob.techStack || []), t],
                          });
                      }}
                    >
                      <Plus className="h-3 w-3" /> Add
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Match */}
              <Card className="p-6">
                <span className="text-[10px] font-black uppercase tracking-widest text-(--brand)">
                  Step 4 — Resume match
                </span>
                <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center">
                  <MatchRing score={d.matchScore} />
                  <div className="min-w-0 flex-1 space-y-3">
                    <div>
                      <Label>Attached resume</Label>
                      <Select
                        value={d.selectedResumeId}
                        onValueChange={(id) => {
                          d.setSelectedResumeId(id);
                          d.handleRegenerateEmail(d.emailTone, d.emailLength, id);
                        }}
                      >
                        <SelectTrigger className="mt-1 w-full">
                          <SelectValue placeholder="Select resume" />
                        </SelectTrigger>
                        <SelectContent>
                          {d.resumes.length > 0 ? (
                            d.resumes.map((r) => (
                              <SelectItem key={r._id} value={r._id}>
                                {r.name} ({r.type})
                              </SelectItem>
                            ))
                          ) : (
                            <>
                              <SelectItem value="mock-r1">React_Frontend.pdf</SelectItem>
                              <SelectItem value="mock-r2">Node_Backend.pdf</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    {d.matchReason && (
                      <p className="flex gap-2 rounded-xl border border-(--border) bg-(--muted-bg)/50 p-3 text-[11px] leading-relaxed">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-(--brand)" />
                        {d.matchReason}
                      </p>
                    )}
                  </div>
                </div>
              </Card>

              {/* Email */}
              <Card className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-(--brand)">
                    Step 5–6 — Review & send
                  </span>
                  {d.regeneratingEmail && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-(--brand)">
                      <RefreshCw className="h-3 w-3 animate-spin" /> Updating…
                    </span>
                  )}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Tone</Label>
                    <div className="mt-1.5 flex rounded-xl border border-(--border) bg-(--input-bg) p-1">
                      {TONES.map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => {
                            d.setEmailTone(tone);
                            d.handleRegenerateEmail(tone, d.emailLength);
                          }}
                          className={cn(
                            "flex-1 rounded-lg py-1.5 text-[10px] font-bold capitalize transition-all cursor-pointer",
                            d.emailTone === tone
                              ? "bg-(--brand) text-white"
                              : "text-(--muted) hover:text-(--foreground)",
                          )}
                        >
                          {tone}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Length</Label>
                    <div className="mt-1.5 flex rounded-xl border border-(--border) bg-(--input-bg) p-1">
                      {LENGTHS.map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => {
                            d.setEmailLength(len);
                            d.handleRegenerateEmail(d.emailTone, len);
                          }}
                          className={cn(
                            "flex-1 rounded-lg py-1.5 text-[10px] font-bold capitalize transition-all cursor-pointer",
                            d.emailLength === len
                              ? "bg-(--brand) text-white"
                              : "text-(--muted) hover:text-(--foreground)",
                          )}
                        >
                          {len}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <Label>Subject</Label>
                    <Input
                      value={d.emailSubject}
                      onChange={(e) => d.setEmailSubject(e.target.value)}
                      className="mt-1 font-bold"
                    />
                  </div>
                  <div>
                    <Label>Email body</Label>
                    <Textarea
                      value={d.emailBody}
                      onChange={(e) => d.setEmailBody(e.target.value)}
                      className="mt-1 min-h-[200px] font-sans leading-relaxed"
                    />
                  </div>
                </div>

                <Button
                  onClick={d.sendEmailApplication}
                  disabled={d.sendingEmail}
                  variant="brand"
                  size="lg"
                  className="mt-5 w-full gap-2"
                >
                  <Send className="h-4 w-4" />
                  {d.sendingEmail ? "Sending…" : "Send via Gmail"}
                </Button>
              </Card>

              {d.showOutreachLogs && (
                <Card className="overflow-hidden animate-slideUp">
                  <div className="border-b border-(--border) bg-(--muted-bg)/50 px-4 py-3">
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      Dispatch log
                    </span>
                  </div>
                  <div className="max-h-40 space-y-1 overflow-y-auto p-4 font-mono text-[10px]">
                    {d.outreachLogs.map((log, i) => (
                      <p key={i} className="text-(--foreground)/85">
                        › {log}
                      </p>
                    ))}
                  </div>
                  {d.emailSentSuccess && (
                    <div className="flex items-center gap-3 border-t border-(--border) bg-emerald-500/5 p-4">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <div>
                        <p className="text-xs font-bold">Sent & tracked</p>
                        <p className="text-[10px] text-(--muted)">
                          View it in the Tracker tab.
                        </p>
                      </div>
                    </div>
                  )}
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
