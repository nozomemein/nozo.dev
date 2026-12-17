import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import type { Manifest } from "vite";

const warningBytes = 100_000;
const articlePage = "pages/blog/[slug].tsx";

export function checkArticleChunks(manifest: Manifest, slugs: string[]) {
	const entries = slugs.map((slug) => `content/blog/${slug}.mdx`).sort();
	const articles = Object.keys(manifest).filter(
		(key) => key.startsWith("content/blog/") && key.endsWith(".mdx"),
	);
	assert.deepEqual(
		articles.sort(),
		entries,
		"Unexpected or missing blog modules",
	);
	const lazy = new Set(manifest[articlePage]?.dynamicImports);
	for (const entry of entries) {
		assert(lazy.has(entry), `Article must load on demand: ${entry}`);
	}
}

export function staticImports(manifest: Manifest, entries: string[]) {
	const modules = new Set(entries);
	const files = new Set<string>();
	for (const key of modules) {
		const chunk = manifest[key];
		assert(chunk, `Missing client module: ${key}`);
		files.add(chunk.file);
		for (const dependency of chunk.imports ?? []) modules.add(dependency);
	}
	return files;
}

export function checkClientJs(directory: string, slugs: string[]) {
	const manifest: Manifest = JSON.parse(
		readFileSync(path.join(directory, ".vite/manifest.json"), "utf8"),
	);
	checkArticleChunks(manifest, slugs);
	const sizes = new Map<string, number>();
	// Track shared route cost separately from the variable size of individual articles.
	for (const page of Object.keys(manifest)) {
		if (
			!page.startsWith("pages/") ||
			!page.endsWith(".tsx") ||
			page.endsWith("/layout.tsx")
		)
			continue;
		const files = staticImports(manifest, [
			"virtual:void-pages-client",
			"pages/layout.tsx",
			page,
		]);
		let bytes = 0;
		for (const file of files) {
			let size = sizes.get(file);
			if (size === undefined) {
				size = gzipSync(readFileSync(path.join(directory, file))).length;
				sizes.set(file, size);
			}
			bytes += size;
		}
		const summary = `${page}: ${(bytes / 1000).toFixed(1)} kB gzip (excluding lazy articles)`;
		if (bytes > warningBytes)
			console.warn(
				`::warning::Client JS exceeds ${warningBytes / 1000} kB on ${summary}`,
			);
		else console.log(summary);
	}
}
