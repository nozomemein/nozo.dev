import { expect, test } from "bun:test";
import { readLinkPreviewCacheFile } from "@/lib/link-preview/cache";

test("falls back to an empty cache if the file is missing", () => {
	expect(readLinkPreviewCacheFile("missing-link-preview-cache.json")).toEqual(
		{},
	);
});
