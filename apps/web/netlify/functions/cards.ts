import { resolveAuditor } from "@blackbox/recorder";
import { getStore } from "@netlify/blobs";

import { blobStore } from "../../server/blob-store";
import { handleCard } from "../../server/vault";

const resourceKey = (url: string) => {
  const { pathname, searchParams } = new URL(url);
  return searchParams.get("key") ?? pathname.split("/").filter(Boolean).pop() ?? "";
};

export default (req: Request) =>
  handleCard(req, resourceKey(req.url), blobStore(getStore("cards")), async (card) => {
    await resolveAuditor(card);
  });
