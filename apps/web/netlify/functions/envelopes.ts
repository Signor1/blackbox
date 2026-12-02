import { getStore } from "@netlify/blobs";

import { blobStore } from "../../server/blob-store";
import { handleEnvelope } from "../../server/vault";

const resourceKey = (url: string) => {
  const { pathname, searchParams } = new URL(url);
  return searchParams.get("key") ?? pathname.split("/").filter(Boolean).pop() ?? "";
};

export default (req: Request) => handleEnvelope(req, resourceKey(req.url), blobStore(getStore("envelopes")));
