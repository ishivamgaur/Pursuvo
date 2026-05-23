"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/layout/page-container";
import { WorkflowSteps } from "@/components/layout/workflow-steps";
import { useSession, signIn } from "next-auth/react";

export function HeroSection() {
  const { data: session } = useSession();

  return (
    <section className="relative pt-16 pb-12 md:pt-24 md:pb-16">
      <PageContainer className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-6 flex justify-center"
        >
          <Badge variant="brand" className="gap-1.5 px-3.5 py-1.5 normal-case">
            <Zap className="h-3 w-3 fill-current" />
            AI-Powered Job Application Workflow
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="mx-auto max-w-4xl text-4xl font-black leading-[1.08] tracking-tighter sm:text-6xl md:text-7xl"
        >
          From job post to outreach in <span className="gradient-text-brand">under 30 seconds</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="mx-auto mt-6 max-w-xl text-sm font-medium leading-relaxed text-(--muted)"
        >
          Upload role-specific resumes, paste any job post or screenshot, get AI extraction and
          matching, draft human-like emails, and send via Gmail — with a built-in application
          tracker.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/dashboard">
            <Button variant="brand" size="lg" className="w-full gap-1.5 sm:w-auto">
              Open Workspace <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
          {!session && (
            <Button
              onClick={() => signIn("google")}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Connect Gmail
            </Button>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="glass-panel mx-auto mt-14 max-w-4xl p-6 md:p-8"
        >
          <p className="mb-5 text-[10px] font-black uppercase tracking-widest text-(--muted)">
            MVP workflow — 7 steps, one pipeline
          </p>
          <WorkflowSteps activeStep={3} />
        </motion.div>
      </PageContainer>
    </section>
  );
}
