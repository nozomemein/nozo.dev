import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { blogDir } from "./paths";
import { parseBlogFrontmatter } from "./schema";

export function readBlogFile(
	slug: string,
	directory = blogDir,
	includeDrafts = false,
) {
	const filePath = path.join(directory, `${slug}.mdx`);
	if (!fs.existsSync(filePath)) return null;
	const { data, content } = matter(fs.readFileSync(filePath, "utf8"));
	// An unfinished draft need not have valid metadata or a parseable MDX body.
	if (!includeDrafts && data.status === "draft") return null;
	return { slug, frontmatter: parseBlogFrontmatter(data, slug), content };
}
