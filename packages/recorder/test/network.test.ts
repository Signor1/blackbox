import { afterEach, describe, expect, it, vi } from "vitest";

import { encodeMemo } from "../src/memo";
import { listAnchors } from "../src/network";

const hash = "d".repeat(64);
const tx = (memo: string, extra: Record<string, unknown> = {}) => ({ txhash: "H", height: "10", timestamp: "t", code: 0, tx: { body: { memo } }, ...extra });

afterEach(() => vi.unstubAllGlobals());

describe("listAnchors", () => {
  it("keeps only successful transactions with a Blackbox memo, in order", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ tx_responses: [tx("Hosting invoice"), tx(encodeMemo({ seq: 0, hash })), tx(encodeMemo({ seq: 1, hash }), { code: 5 })] })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const anchors = await listAnchors("qor1agent");
    expect(anchors).toEqual([{ seq: 0, hash, txHash: "H", height: 10, timestamp: "t" }]);
    const url = new URL(fetchMock.mock.calls[0]![0] as string);
    expect(url.searchParams.get("query")).toBe("message.sender='qor1agent'");
    expect(url.searchParams.get("order_by")).toBe("ORDER_BY_ASC");
  });

  it("pages until a short page", async () => {
    const full = { tx_responses: Array.from({ length: 100 }, () => tx("x")) };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(full)))
      .mockResolvedValueOnce(new Response(JSON.stringify({ tx_responses: [tx(encodeMemo({ seq: 0, hash }))] })));
    vi.stubGlobal("fetch", fetchMock);
    expect(await listAnchors("qor1agent")).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("fails loudly when the node does not answer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 503 })));
    await expect(listAnchors("qor1agent")).rejects.toThrow("HTTP 503");
  });
});
