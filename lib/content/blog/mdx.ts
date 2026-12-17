import fs from "node:fs";
import type { MDXContent } from "mdx/types";
import { readBlogFile } from "./files";
import { blogDir } from "./paths";
import type { BlogFrontmatter } from "./schema";

export type BlogFrontmatterBase = Pick<
	BlogFrontmatter,
	"title" | "description"
>;
export type BlogPostSummary = { slug: string; frontmatter: BlogFrontmatter };

export type BlogPost = BlogPostSummary & { Component: MDXContent };

type DiscoveryOptions = { includeDrafts?: boolean; directory?: string };

function* blogFiles({
	directory = blogDir,
	includeDrafts = false,
}: DiscoveryOptions = {}) {
	if (!fs.existsSync(directory)) return;
	for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
		if (
			!entry.isFile() ||
			!entry.name.endsWith(".mdx") ||
			entry.name.startsWith("_")
		)
			continue;
		const slug = entry.name.slice(0, -4);
		const file = readBlogFile(slug, directory, includeDrafts);
		if (file) yield file;
	}
}

export function listBlogSlugs(options?: DiscoveryOptions) {
	return Array.from(blogFiles(options), ({ slug }) => slug);
}

export function* publishedBlogContents(directory = blogDir) {
	for (const { content } of blogFiles({ directory })) yield content;
}

export function listBlogPostSummaries(
	options?: DiscoveryOptions,
): BlogPostSummary[] {
	return Array.from(blogFiles(options), ({ slug, frontmatter }) => ({
		slug,
		frontmatter,
	})).sort(
		(a, b) => Date.parse(b.frontmatter.date) - Date.parse(a.frontmatter.date),
	);
}
