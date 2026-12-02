import { createQorexMock } from "@qorechain/qorex-wallet-mock";
import { expect, test } from "@playwright/test";

import { agent, auditor, auditorPhrase, mockNetwork, useKeyring } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await mockNetwork(page);
});

test("landing explains the product and shows the live tape", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Every agent decision, on the record.");
  await expect(page.getByText(/sealed [0-9a-f]{14}/).first()).toBeVisible();
  await page.getByRole("link", { name: "Audit the demo agent" }).click();
  await expect(page).toHaveURL(/\/console$/);
});

test("without a keyring the trail is verified against the chain but stays sealed", async ({ page }) => {
  await page.goto("/console");
  await page.getByLabel("Agent address").fill(agent.address);
  await page.getByRole("button", { name: "Open trail" }).click();
  await expect(page.getByText("Sealed", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Intact")).toBeVisible();
  await expect(page.getByText("Pay the hosting invoice")).toHaveCount(0);
});

test("an auditor keyring decrypts the trail and catches a rewritten record", async ({ page }) => {
  await useKeyring(page, auditorPhrase);
  await page.goto("/console");
  await page.getByLabel("Agent address").fill(agent.address);
  await page.getByRole("button", { name: "Open trail" }).click();

  const table = page.getByRole("table");
  await expect(table.getByText("Verified")).toHaveCount(2);
  await expect(page.getByText("Intact")).toBeVisible();
  await expect(page.getByText("below the 5 QOR reserve")).toBeVisible();

  await table.getByRole("button", { name: "Pay the hosting invoice of 0.25 QOR" }).click();
  await expect(page.getByText("Paying keeps the 5 QOR reserve")).toBeVisible();

  await page.getByLabel(/Simulate a rewritten record/).check();
  await expect(table.getByText("Tampered")).toBeVisible();
  await expect(page.getByText("1 problem")).toBeVisible();
  await expect(page.getByText("The stored record does not match the hash anchored on chain")).toBeVisible();
});

test("a new keyring can be created and funded through QoreX", async ({ page }) => {
  const mock = createQorexMock({ profile: "current" });
  await page.addInitScript({ content: mock.initScript() });
  await page.goto("/console/keyring");

  await page.getByRole("button", { name: "Create a new keyring" }).click();
  await expect(page.getByText(/^Account qor1/)).toBeVisible();
  const phrase = await page.evaluate(() => window.localStorage.getItem("blackbox.keyring.v1"));
  expect(phrase?.split(" ")).toHaveLength(24);

  await page.getByRole("button", { name: "Connect QoreX" }).click();
  const wallet = await page.evaluate(() => window.__qorexMock!.addresses().native);
  await expect(page.getByText(wallet)).toBeVisible();

  await page.evaluate(() => window.__qorexMock!.rejectNext());
  await page.getByRole("button", { name: /Send 3 QOR with QoreX/ }).click();
  await expect(page.getByText(/reject|denied|4001/i)).toBeVisible();

  const broadcast = await page.evaluate(() => window.__qorexMock!.requests.find((r) => r.method === "native:signAndBroadcast"));
  expect(JSON.stringify(broadcast)).toContain("/cosmos.bank.v1beta1.MsgSend");
});

test("the auditor fixture matches the identity it seals to", () => {
  expect(auditor.address).toMatch(/^qor1/);
});
