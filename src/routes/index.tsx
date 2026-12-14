import { createFileRoute } from "@tanstack/react-router";

import { DemoSection } from "@/components/site/DemoSection";
import { Faq } from "@/components/site/Faq";
import { Hero } from "@/components/site/Hero";
import {
  BigMarquee,
  Comparison,
  EmbedPreview,
  HowItWorks,
  Pricing,
} from "@/components/site/LandingSections";
import { BackToTop, ScrollProgress, SmoothScroll } from "@/components/site/Motion";
import { SectionDots } from "@/components/site/SectionDots";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QuotePanel — Instant quote panels for service businesses" },
      {
        name: "description",
        content:
          "Swap your contact form for a tactile instant-price panel. Customers flip on the jobs they need and lock in a quote in 60 seconds.",
      },
      { property: "og:title", content: "QuotePanel — Instant quote panels for service businesses" },
      {
        property: "og:description",
        content:
          "Swap your contact form for a tactile instant-price panel. Customers flip on the jobs they need and lock in a quote in 60 seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <ScrollProgress />
      <SmoothScroll />
      <SiteHeader />
      <main>
        <Hero />
        <HowItWorks />
        <DemoSection />
        <Comparison />
        <BigMarquee />
        <EmbedPreview />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
      <BackToTop />
      <SectionDots />
    </div>
  );
}
