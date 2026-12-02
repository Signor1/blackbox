import { resolveAuditor } from "@blackbox/recorder/chain";
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

import { blobStore } from "../../server/blob-store";
import { handleCard } from "../../server/vault";

export default (req: Request, context: Context) =>
  handleCard(req, context.params.address ?? "", blobStore(getStore("cards")), async (card) => {
    await resolveAuditor(card);
  });

export const config: Config = { path: "/api/cards/:address" };
