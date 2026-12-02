import { motion } from "motion/react";

import { inView, rise } from "./motion";

const USE_CASES = [
  ["Treasury and DAO agents", "Show the council why the agent paid, rebalanced or held, without publishing the treasury's strategy."],
  ["Trading and DCA agents", "Keep every signal and threshold private, and still prove to an investor that no trade was explained after the fact."],
  ["Payment and bill agents", "Give finance a tamper-evident record of each invoice paid or deferred, with the transaction it produced."],
  ["Regulated operators", "Hand a supervisor a read key and an audit report instead of a log export they have to take on trust."],
];

export function UseCases() {
  return (
    <section className="bg-frost text-midnight">
      <div className="mx-auto max-w-[1280px] px-5 py-28 sm:px-8">
        <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">For every agent that moves money.</h2>
        <dl className="mt-16 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {USE_CASES.map(([title, body], i) => (
            <motion.div key={title} custom={i} variants={rise} {...inView}>
              <dt className="text-2xl font-bold tracking-tight">{title}</dt>
              <dd className="mt-3 max-w-lg text-[17px] leading-relaxed">{body}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const COMPARISON = [
  ["Who can read the reasoning", "Anyone with server access", "Only the auditors it was sealed to"],
  ["Can the operator rewrite history", "Yes, silently", "Every change shows as tampered, missing or a gap"],
  ["Proof of when it was decided", "Server clock", "QoreChain block height and time"],
  ["Safe against harvest-now, decrypt-later", "No", "ML-KEM-1024 encryption"],
  ["Safe if the agent's ECDSA key leaks", "Not applicable", "Anchors also need its ML-DSA-87 signature"],
];

export function Comparison() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-28 sm:px-8">
      <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">Logs ask for trust. Blackbox gives proof.</h2>
      <div className="mt-14 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[17px]">
          <thead>
            <tr className="text-sm text-muted">
              <th className="w-[34%] pb-4 font-medium" scope="col">
                <span className="sr-only">Question</span>
              </th>
              <th className="pb-4 font-medium" scope="col">
                Agent logs
              </th>
              <th className="pb-4 font-semibold text-mint" scope="col">
                Blackbox
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([question, logs, blackbox]) => (
              <tr key={question} className="border-t border-edge">
                <th scope="row" className="py-5 pr-6 font-semibold">
                  {question}
                </th>
                <td className="py-5 pr-6 text-muted">{logs}</td>
                <td className="py-5">{blackbox}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const FAQ = [
  [
    "Does Blackbox see my agent's reasoning?",
    "No. Records are encrypted on the agent's machine before they leave it. The store keeps ciphertext under its SHA-256 and refuses anything that does not match.",
  ],
  [
    "What does it cost to run?",
    "About 0.12 QOR once to register the agent's keys, then one small hybrid transaction per decision, about 0.02 QOR on testnet.",
  ],
  [
    "Can a leaked classical key forge the trail?",
    "No. QoreChain requires every transaction from the agent's account to carry its ML-DSA-87 signature, so an attacker with only the ECDSA key cannot anchor anything.",
  ],
  [
    "What if the store loses a record?",
    "The anchor stays on chain, and the console marks the record as missing. Because envelopes are content-addressed, they can be mirrored to any second store.",
  ],
  [
    "Can I add or remove an auditor?",
    "Yes. The agent's auditor list applies to every record it writes from then on. Records already written stay readable only by the auditors they were sealed to.",
  ],
];

export function Faq() {
  return (
    <section className="mx-auto grid max-w-[1280px] gap-12 px-5 pb-28 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
      <h2 className="text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">Questions auditors ask.</h2>
      <div className="divide-y divide-edge">
        {FAQ.map(([question, answer]) => (
          <details key={question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold">
              {question}
              <span className="text-2xl leading-none text-mint transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
