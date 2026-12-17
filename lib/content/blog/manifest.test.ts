import { describe, expect, test } from "bun:test";
import { blogManifestSource } from "@/lib/content/blog/manifest";

describe("blogManifestSource", () => {
	test("emits only public MDX imports and safely serializes metadata", () => {
		const frontmatter = {
			title: 'A "quoted" title',
			description: "Description",
			date: "2026-01-01",
		};
		const source = blogManifestSource(
			[
				{ slug: "published", frontmatter },
				{ slug: "draft", frontmatter: { ...frontmatter, status: "draft" } },
				{ slug: "_private", frontmatter },
			],
			"/content/blog",
			true,
		);
		expect(source).toContain('import Post0 from "/content/blog/published.mdx"');
		expect(source).toContain(JSON.stringify(frontmatter));
		expect(source).not.toContain("draft");
		expect(source).not.toContain("_private");
	});

	test("loads each public article on demand without sending the metadata registry", () => {
		const frontmatter = {
			title: "Private registry marker",
			description: "Description",
			date: "2026-01-01",
		};
		const source = blogManifestSource(
			[
				{ slug: "a", frontmatter },
				{ slug: "b", frontmatter },
				{ slug: "hidden", frontmatter: { ...frontmatter, status: "draft" } },
				{ slug: "_secret", frontmatter },
			],
			"/content/blog",
			false,
		);
		expect(source).toContain('lazy(() => import("/content/blog/a.mdx"))');
		expect(source).toContain('lazy(() => import("/content/blog/b.mdx"))');
		expect(source).not.toContain(frontmatter.title);
		expect(source).not.toContain("hidden");
		expect(source).not.toContain("_secret");
	});

	test("supports an empty blog", () => {
		expect(blogManifestSource([], "/content/blog", true)).toContain(
			"export default []",
		);
	});
});
