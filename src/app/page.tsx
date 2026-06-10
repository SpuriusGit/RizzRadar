import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ExampleAnalysis } from "@/components/landing/example-analysis";
import { SafetySection } from "@/components/landing/safety-section";
import { PricingTeaser } from "@/components/landing/pricing-teaser";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <ExampleAnalysis />
      <SafetySection />
      <PricingTeaser />
    </>
  );
}
