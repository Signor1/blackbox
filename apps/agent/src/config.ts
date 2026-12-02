import { readFileSync } from "node:fs";

export interface AgentConfig {
  mnemonic: string;
  auditors: string[];
  vaultUrl: string;
  payee: string;
}

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name}`);
  return value;
};

export function loadConfig(): AgentConfig {
  const mnemonic = process.env.AGENT_MNEMONIC ?? JSON.parse(readFileSync(required("AGENT_SECRETS_FILE"), "utf8")).agent;
  return {
    mnemonic,
    auditors: required("AUDITORS").split(",").map((a) => a.trim()).filter(Boolean),
    vaultUrl: required("VAULT_URL"),
    payee: required("PAYEE"),
  };
}
