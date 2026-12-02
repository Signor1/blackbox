import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

import { blobStore } from "../../server/blob-store";
import { handleEnvelope } from "../../server/vault";

export default (req: Request, context: Context) => handleEnvelope(req, context.params.hash ?? "", blobStore(getStore("envelopes")));

export const config: Config = { path: "/api/envelopes/:hash" };
