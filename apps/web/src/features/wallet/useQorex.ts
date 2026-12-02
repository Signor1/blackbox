import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "../../lib/format";
import { connectQorex, getQorex } from "./qorex";

export function useQorex() {
  const [address, setAddress] = useState<string | null>(null);
  const [installed, setInstalled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const check = () => setInstalled(Boolean(getQorex()));
    check();
    const timer = window.setTimeout(check, 800);
    return () => window.clearTimeout(timer);
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    try {
      setAddress(await connectQorex());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  return { address, installed, error, connect };
}
