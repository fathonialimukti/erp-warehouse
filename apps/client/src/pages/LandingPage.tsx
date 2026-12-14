import { useEffect } from "react";
import MarketingLayout from "./marketing/MarketingLayout";
import { HeroSection } from "./landing/_HeroSection";
import { StatsBar } from "./landing/_StatsBar";
import { FeaturesSection } from "./landing/_FeaturesSection";
import { RagShowcase } from "./landing/_RagShowcase";
import { AiWorkflowShowcase } from "./landing/_AiWorkflowShowcase";
import { TechStackSection } from "./landing/_TechStackSection";
import { CtaSection } from "./landing/_CtaSection";

function LandingPage() {
  useEffect(() => {
    document.title = "WMS — Warehouse Management System";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc)
      metaDesc.setAttribute(
        "content",
        "Warehouse management with a live 3D warehouse map, stock tracking, approvals, and reports — plus an AI assistant.",
      );
  }, []);

  return (
    <MarketingLayout>
      <div data-ai-context={JSON.stringify({ section: "landing" })}>
        <HeroSection />
        <StatsBar />
        <FeaturesSection />
        <RagShowcase />
        <AiWorkflowShowcase />
        <TechStackSection />
        <CtaSection />
      </div>
    </MarketingLayout>
  );
}

export { LandingPage };
