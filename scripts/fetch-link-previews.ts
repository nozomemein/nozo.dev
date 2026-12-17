import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { publishedBlogContents } from "@/lib/content/blog/mdx";
import { extractLinkCardHrefs } from "@/lib/link-card/extract-hrefs";
import {
	linkPreviewCachePath,
	readLinkPreviewCacheFile,
} from "@/lib/link-preview/cache";
import {
	resolveImageUrl,
	shouldSkipFetch,
} from "@/lib/link-preview/fetch-policy";
import type { LinkPreview } from "@/lib/link-preview/types";

const FETCH_TIMEOUT_MS = 5000;
const CONCURRENCY = 4;

export function extractLinkCardUrls(directory?: string) {
	const urls = new Set<string>();
	for (const content of publishedBlogContents(directory)) {
		for (const href of extractLinkCardHrefs(content)) {
			if (isFetchableUrl(href)) urls.add(href);
		}
	}
	return [...urls];
}

function isFetchableUrl(url: string): boolean {
	try {
		const parsed = new URL(url);
		return parsed.protocol === "http:" || parsed.protocol === "https:";
	} catch {
		return false;
	}
}

function firstMetaValue(
	$: cheerio.CheerioAPI,
	selectors: Array<{ attr: "content" | "text"; selector: string }>,
): string | undefined {
	for (const { selector, attr } of selectors) {
		const element = $(selector).first();
		if (element.length === 0) {
			continue;
		}

		const value =
			attr === "text" ? element.text().trim() : element.attr("content")?.trim();

		if (value) {
			return value;
		}
	}

	return undefined;
}

async function fetchPreview(url: string): Promise<Partial<LinkPreview>> {
	const response = await fetch(url, {
		signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
		headers: {
			"User-Agent": "nozo.dev-link-preview/1.0",
			Accept: "text/html,application/xhtml+xml",
		},
	});
	if (!response.ok) {
		throw new Error(`HTTP ${response.status} for ${url}`);
	}

	const html = await response.text();
	const $ = cheerio.load(html);

	const title = firstMetaValue($, [
		{ selector: 'meta[property="og:title"]', attr: "content" },
		{ selector: 'meta[name="twitter:title"]', attr: "content" },
		{ selector: "title", attr: "text" },
	]);

	const description = firstMetaValue($, [
		{ selector: 'meta[property="og:description"]', attr: "content" },
		{ selector: 'meta[name="description"]', attr: "content" },
		{ selector: 'meta[name="twitter:description"]', attr: "content" },
	]);

	const rawImage = firstMetaValue($, [
		{ selector: 'meta[property="og:image"]', attr: "content" },
		{ selector: 'meta[name="twitter:image"]', attr: "content" },
	]);

	const siteName = firstMetaValue($, [
		{ selector: 'meta[property="og:site_name"]', attr: "content" },
	]);

	const image = rawImage ? resolveImageUrl(rawImage, response.url) : undefined;

	return {
		title,
		description,
		image,
		siteName,
	};
}

function hasSuccessfulPreview(entry: LinkPreview | undefined): boolean {
	return Boolean(
		entry?.fetchedAt &&
			(entry.title || entry.description || entry.image || entry.siteName),
	);
}

async function mapWithConcurrency<T, R>(
	items: T[],
	concurrency: number,
	fn: (item: T) => Promise<R>,
): Promise<R[]> {
	const results: R[] = new Array(items.length);
	let index = 0;

	async function worker() {
		while (index < items.length) {
			const current = index;
			index += 1;
			results[current] = await fn(items[current]);
		}
	}

	await Promise.all(
		Array.from({ length: Math.min(concurrency, items.length) }, () => worker()),
	);

	return results;
}

async function main() {
	const urls = extractLinkCardUrls();
	const cache = readLinkPreviewCacheFile();
	const urlsToFetch = urls.filter((url) => !shouldSkipFetch(cache[url]));

	const current = new Set(urls);
	let changed = false;
	for (const url of Object.keys(cache)) {
		if (!current.has(url)) {
			delete cache[url];
			changed = true;
		}
	}

	if (!changed && urlsToFetch.length === 0) {
		console.log("No link previews to fetch.");
		return;
	}

	console.log(`Fetching ${urlsToFetch.length} link preview(s)...`);

	await mapWithConcurrency(urlsToFetch, CONCURRENCY, async (url) => {
		try {
			const preview = await fetchPreview(url);
			cache[url] = {
				...preview,
				fetchedAt: new Date().toISOString(),
			};
			console.log(`Fetched: ${url}`);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			console.warn(`Failed to fetch ${url}: ${message}`);

			if (hasSuccessfulPreview(cache[url])) {
				return;
			}

			cache[url] = {
				failedAt: new Date().toISOString(),
			};
		}
	});

	fs.mkdirSync(path.dirname(linkPreviewCachePath), { recursive: true });
	fs.writeFileSync(
		linkPreviewCachePath,
		`${JSON.stringify(cache, null, "\t")}\n`,
	);
	console.log(`Saved link previews to ${linkPreviewCachePath}`);
}

if (import.meta.main) await main();
