import { KeyRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useConsole } from "../pages/ConsoleLayout";
import { shortAddress } from "../lib/format";

export function IdentityChip() {
  const { keyring } = useConsole();
  const address = keyring.identity?.address;
  return (
    <Link
      to="/console/keyring"
      className="inline-flex h-10 items-center gap-2 rounded-full bg-raised px-4 text-sm font-medium transition-colors hover:bg-edge"
      aria-label={address ? `Reading as ${address}` : "Set up an auditor keyring"}
    >
      <KeyRound className={`size-4 ${address ? "text-mint" : "text-muted"}`} aria-hidden />
      {address ? (
        <>
          <span className="hidden font-mono text-[13px] sm:inline">{shortAddress(address)}</span>
          {keyring.isDemo && <span className="rounded-full bg-mint/15 px-2 py-0.5 text-xs font-semibold text-mint">Demo</span>}
        </>
      ) : (
        <span className="hidden text-muted sm:inline">No keyring</span>
      )}
    </Link>
  );
}
