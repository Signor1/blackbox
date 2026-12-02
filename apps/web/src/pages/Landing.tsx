import { Faq } from "../features/site/Faq";
import { Hero } from "../features/site/Hero";
import { LiveDemo } from "../features/site/LiveDemo";
import { Nav } from "../features/site/Nav";
import { CtaSection } from "../features/site/sections/cta-section";
import { DevelopersSection } from "../features/site/sections/developers-section";
import { FeaturesSection } from "../features/site/sections/features-section";
import { FooterSection } from "../features/site/sections/footer-section";
import { HowItWorksSection } from "../features/site/sections/how-it-works-section";
import { InfrastructureSection } from "../features/site/sections/infrastructure-section";
import { IntegrationsSection } from "../features/site/sections/integrations-section";
import { MetricsSection } from "../features/site/sections/metrics-section";
import { PricingSection } from "../features/site/sections/pricing-section";
import { SecuritySection } from "../features/site/sections/security-section";
import { useChainPulse } from "../features/landing/useChainPulse";

export function Landing() {
  const { height, anchors } = useChainPulse();
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-midnight text-frost">
      <Nav />
      <Hero height={height} anchors={anchors} />
      <FeaturesSection />
      <HowItWorksSection />
      <LiveDemo anchors={anchors} />
      <InfrastructureSection height={height} anchors={anchors} />
      <SecuritySection />
      <MetricsSection height={height} />
      <DevelopersSection />
      <IntegrationsSection />
      <PricingSection />
      <Faq />
      <CtaSection />
      <FooterSection />
    </main>
  );
}
