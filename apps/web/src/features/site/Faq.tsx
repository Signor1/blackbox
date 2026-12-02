import { Plus } from "lucide-react";

import { Container, Kicker, reveal, useInView } from "./primitives";

const FAQ = [
  ["Can Blackbox read my agent's reasoning?", "No. Records are encrypted on the agent's machine before they are sent. The store keeps ciphertext and refuses anything that doesn't match its fingerprint."],
  ["What does it cost to run?", "On testnet, about 0.12 QOR once to register keys, then about 0.02 QOR per decision. Hosted plans are priced per agent, never per record."],
  ["Can someone fake a record with a stolen key?", "Not with the old-style key alone. QoreChain requires every transaction from the agent to carry its ML-DSA-87 signature as well."],
  ["What if the store loses a record?", "Its fingerprint stays on chain and the console marks the record as missing. Records can be copied to a second store at any time."],
  ["Can I add or remove an auditor?", "Yes. The change applies to every record written after it. Older records stay readable only by the auditors they were sealed to."],
  ["Does it help with regulation?", "Laws like the EU AI Act ask for automatic, tamper-resistant logs of high-risk AI systems. Blackbox gives you that trail, plus a report you can hand over."],
];

export function Faq() {
  const { ref, visible } = useInView<HTMLElement>();
  return (
    <section id="faq" ref={ref} className="relative py-32 lg:py-40">
      <Container className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Kicker className="mb-6">FAQ</Kicker>
          <h2 {...reveal(visible)} className={`${reveal(visible).className} font-display text-6xl leading-[0.9] tracking-tight md:text-7xl`}>
            Questions
            <br />
            <span className="text-muted">auditors ask.</span>
          </h2>
        </div>
        <div className="divide-y divide-frost/10 border-y border-frost/10 lg:col-span-7">
          {FAQ.map(([question, answer], i) => (
            <details key={question} style={reveal(visible, 100 + i * 60).style} className={`group py-6 ${reveal(visible, 100 + i * 60).className}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl">
                {question}
                <Plus className="size-5 shrink-0 text-mint transition-transform duration-300 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
