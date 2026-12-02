import { Faq } from "../features/site/Faq";
import { Hero } from "../features/site/Hero";
import { LiveDemo } from "../features/site/LiveDemo";
import { Nav } from "../features/site/Nav";
import { CtaSection } from "../features/site/t/cta-section";
import { DevelopersSection } from "../features/site/t/developers-section";
import { FeaturesSection } from "../features/site/t/features-section";
import { FooterSection } from "../features/site/t/footer-section";
import { HowItWorksSection } from "../features/site/t/how-it-works-section";
import { InfrastructureSection } from "../features/site/t/infrastructure-section";
import { IntegrationsSection } from "../features/site/t/integrations-section";
import { MetricsSection } from "../features/site/t/metrics-section";
import { PricingSection } from "../features/site/t/pricing-section";
import { SecuritySection } from "../features/site/t/security-section";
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
