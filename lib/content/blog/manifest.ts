import path from "node:path";
import type { BlogPostSummary } from "./mdx";

export function blogManifestSource(
	posts: BlogPostSummary[],
	directory: string,
	server: boolean,
) {
	const published = posts.filter(
		(post) => !post.slug.startsWith("_") && post.frontmatter.status !== "draft",
	);
	// Prerender complete HTML synchronously. Clients load only the requested article.
	const imports = server ? [] : ['import { lazy } from "react";'];
	const entries = published.map(({ slug }, index) => {
		const file = JSON.stringify(path.join(directory, `${slug}.mdx`));
		if (server) imports.push(`import Post${index} from ${file};`);
		const component = server ? `Post${index}` : `lazy(() => import(${file}))`;
		return `[${JSON.stringify(slug)}, ${component}]`;
	});
	return [
		...imports,
		`export const components = new Map([${entries.join(",\n")}]);`,
		...(server ? [`export default ${JSON.stringify(published)};`] : []),
	].join("\n");
}
