/// <reference types="vite-plus/client" />

declare module "virtual:blog-posts" {
	const posts: import("@/lib/content/blog/mdx").BlogPostSummary[];
	export const components: ReadonlyMap<
		string,
		import("@/lib/content/blog/mdx").BlogPost["Component"]
	>;
	export default posts;
}
