import fs from "node:fs";
import path from "node:path";
import { parseLinkPreviewCache } from "./parse";
import type { LinkPreviewCache } from "./types";

export const linkPreviewCachePath = path.join(
	process.cwd(),
	"content",
	"generated",
	"link-previews.json",
);

export function readLinkPreviewCacheFile(
	filePath = linkPreviewCachePath,
): LinkPreviewCache {
	if (!fs.existsSync(filePath)) {
		return {};
	}

	try {
		return parseLinkPreviewCache(JSON.parse(fs.readFileSync(filePath, "utf8")));
	} catch {
		return {};
	}
}
