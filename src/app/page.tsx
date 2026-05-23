"use client";

import { AppHeader } from "@/components/layout/app-header";
import { AppFooter } from "@/components/layout/app-footer";
import { HeroSection } from "@/components/marketing/hero-section";
import { FeaturesSection } from "@/components/marketing/features-section";
import { PipelinePreview } from "@/components/marketing/pipeline-preview";
import { CtaSection } from "@/components/marketing/cta-section";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader variant="marketing" />
      <main className="flex-1">
        <HeroSection />
        <PipelinePreview />
        <FeaturesSection />
        <CtaSection />
      </main>
      <AppFooter showWatermark />
    </div>
  );
}
