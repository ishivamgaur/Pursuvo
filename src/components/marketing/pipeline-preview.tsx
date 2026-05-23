"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

const TRACKS = [
  {
    id: "frontend",
    label: "Frontend",
    company: "Stripe",
    role: "Frontend Engineer",
    email: "checkout-careers@stripe.com",
    stack: ["React", "Next.js", "TypeScript"],
    resume: "React_Frontend_Resume.pdf",
    score: 94,
    subject: "Frontend Engineer — Checkout Billing",
    body: `Hi Stripe team,

I saw your Frontend Engineer opening on the billing checkout team. I match your React, Next.js, and TypeScript stack.

- Built scalable platforms with React and TypeScript
- Focus on performance, hooks, and clean UI architecture

Resume attached — happy to jump on a quick call.

Best,
Shivam`,
  },
  {
    id: "backend",
    label: "Backend",
    company: "Vercel",
    role: "Backend Engineer",
    email: "backend-hiring@vercel.com",
    stack: ["Node.js", "Express", "MongoDB"],
    resume: "Node_Backend_Resume.pdf",
    score: 91,
    subject: "Backend API Engineer — Serverless Runtimes",
    body: `Dear Vercel team,

Reaching out for your Backend Engineer role. Strong fit on Node.js, Express, and serverless APIs.

- Scalable microservices and database design
- Node runtime and performance optimization

Resume attached — would love to connect.

Sincerely,
Shivam`,
  },
  {
    id: "mobile",
    label: "Mobile",
    company: "Airbnb",
    role: "Mobile Developer",
    email: "mobile-hiring@airbnb.com",
    stack: ["React Native", "Redux", "iOS"],
    resume: "Mobile_App_Resume.pdf",
    score: 88,
    subject: "React Native — Booking Flows",
    body: `Hi Airbnb mobile team,

Interested in your React Native opening. Experience with Redux and native-feeling consumer flows.

Resume attached — open to a brief intro call.

Best,
Shivam`,
  },
] as const;

type Track = (typeof TRACKS)[number];

export function PipelinePreview() {
  const [track, setTrack] = useState<Track>(TRACKS[0]);
  const [tab, setTab] = useState<"details" | "match" | "email">("details");
  const [running, setRunning] = useState(false);

  const run = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setTab("details");
    }, 1400);
  };

  return (
    <section className="py-16 md:py-20">
      <PageContainer className="space-y-10">
        <SectionHeader
          badge="Live preview"
          badgeIcon={<Activity className="h-3 w-3" />}
          title="See the"
          highlight="extraction pipeline"
          description="Select a career track, run the matcher, and preview extracted fields, resume score, and email draft."
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="pipeline-mock overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-(--border) bg-(--muted-bg)/50 px-5 py-3">
            <span className="text-xs font-bold">Workflow sandbox</span>
            <span className="flex items-center gap-2 text-[10px] font-bold text-(--muted)">
              <span
                className={`h-2 w-2 rounded-full ${running ? "animate-pulse bg-amber-500" : "bg-(--brand)"}`}
              />
              {running ? "Processing" : "Ready"}
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            <div className="space-y-5 border-(--border) p-6 lg:col-span-5 lg:border-r">
              <p className="text-[10px] font-black uppercase tracking-wider text-(--muted)">
                Select track
              </p>
              <div className="grid grid-cols-3 gap-2">
                {TRACKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTrack(t);
                      run();
                    }}
                    className={`rounded-lg border py-2 text-[10px] font-bold transition-all cursor-pointer ${
                      track.id === t.id
                        ? "border-(--brand) bg-(--brand-muted) text-(--brand)"
                        : "border-(--border) text-(--muted) hover:border-(--brand)/40"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <Card className="!shadow-none border-(--border) bg-(--input-bg)/50 p-4 text-xs leading-relaxed text-(--muted)">
                Hiring a {track.role} at {track.company}. Stack: {track.stack.join(", ")}. Contact:{" "}
                {track.email}
              </Card>
              <Button onClick={run} disabled={running} variant="brand" className="w-full gap-2">
                <Activity className={`h-4 w-4 ${running ? "animate-spin" : ""}`} />
                {running ? "Extracting…" : "Run pipeline"}
              </Button>
            </div>

            <div className="flex flex-col lg:col-span-7">
              <div className="flex gap-1 border-b border-(--border) p-3">
                {(
                  [
                    ["details", "Extracted"],
                    ["match", "Match"],
                    ["email", "Email"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    disabled={running}
                    onClick={() => setTab(id)}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-all cursor-pointer disabled:opacity-40 ${
                      tab === id
                        ? "bg-(--foreground) text-(--background)"
                        : "text-(--muted) hover:bg-(--muted-bg)"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="min-h-[280px] flex-1 p-6">
                {running ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 py-12">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-(--border) border-t-(--brand)" />
                    <p className="text-xs font-bold text-(--muted)">AI parsing job data…</p>
                  </div>
                ) : tab === "details" ? (
                  <div className="animate-fadeIn grid gap-4 sm:grid-cols-2">
                    {[
                      ["Role", track.role],
                      ["Company", track.company],
                      ["Email", track.email],
                      ["Resume", track.resume],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <span className="text-[9px] font-black uppercase text-(--muted)">
                          {k}
                        </span>
                        <p className="mt-1 text-xs font-semibold">{v}</p>
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <span className="text-[9px] font-black uppercase text-(--muted)">
                        Stack
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {track.stack.map((s) => (
                          <span
                            key={s}
                            className="rounded-md border border-(--border) bg-(--muted-bg) px-2 py-1 text-[10px] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : tab === "match" ? (
                  <div className="animate-fadeIn space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold">{track.resume}</p>
                        <p className="text-[10px] text-(--muted)">Best match</p>
                      </div>
                      <span className="text-3xl font-light text-(--brand)">
                        {track.score}%
                      </span>
                    </div>
                    <p className="flex gap-2 text-xs text-(--muted)">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-(--brand)" />
                      Stack alignment on {track.stack.slice(0, 2).join(" and ")}.
                    </p>
                  </div>
                ) : (
                  <div className="animate-fadeIn space-y-3 text-xs">
                    <p>
                      <span className="text-(--muted)">Subject: </span>
                      <strong>{track.subject}</strong>
                    </p>
                    <pre className="whitespace-pre-wrap rounded-xl border border-(--border) bg-(--input-bg)/50 p-4 font-sans text-(--foreground)/90 leading-relaxed">
                      {track.body}
                    </pre>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-(--border) px-6 py-4">
                <span className="text-[10px] font-medium text-(--muted)">
                  Review before send — always
                </span>
                <Link href="/dashboard">
                  <Button variant="brand" size="sm" className="gap-1">
                    Try in workspace <ArrowUpRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </PageContainer>
    </section>
  );
}
