import { Outlet, useOutletContext } from "react-router-dom";

import { useKeyring, type Keyring } from "../features/keyring/useKeyring";
import { useQorex } from "../features/wallet/useQorex";

type ConsoleContext = { keyring: Keyring; qorex: ReturnType<typeof useQorex> };

export function ConsoleLayout() {
  const keyring = useKeyring();
  const qorex = useQorex();
  return <Outlet context={{ keyring, qorex } satisfies ConsoleContext} />;
}

export const useConsole = () => useOutletContext<ConsoleContext>();
