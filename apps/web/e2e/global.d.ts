import type { QorexMockControl } from "@qorechain/qorex-wallet-mock";

declare global {
  interface Window {
    __qorexMock?: QorexMockControl;
  }
}
