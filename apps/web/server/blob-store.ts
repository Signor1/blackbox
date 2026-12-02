import type { getStore } from "@netlify/blobs";

import type { KeyValueStore } from "./vault";

export const blobStore = (store: ReturnType<typeof getStore>): KeyValueStore => ({
  get: (key) => store.get(key, { type: "text" }),
  set: async (key, value) => {
    await store.set(key, value);
  },
});
