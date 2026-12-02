/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEMO_AGENT?: string;
  readonly VITE_VAULT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
