import { expect, test } from "bun:test";
import { checkArticleChunks, staticImports } from "./client-js";

const article = "content/blog/public.mdx";
const manifest = {
	"pages/blog/[slug].tsx": {
		file: "page.js",
		imports: ["shared"],
		dynamicImports: [article],
	},
	shared: { file: "shared.js", imports: ["common"] },
	common: { file: "common.js", imports: ["shared"] },
	[article]: { file: "public.js" },
};

test("checks that only published posts have lazy chunks", () => {
	expect(() => checkArticleChunks(manifest, ["public"])).not.toThrow();
	expect(() => checkArticleChunks(manifest, [])).toThrow("Unexpected");
	expect(() => checkArticleChunks(manifest, ["public", "missing"])).toThrow(
		"missing",
	);
	expect(() =>
		checkArticleChunks(
			{ ...manifest, "pages/blog/[slug].tsx": { file: "page.js" } },
			["public"],
		),
	).toThrow("on demand");
});

test("counts shared chunks once and excludes dynamic imports", () => {
	expect(staticImports(manifest, ["pages/blog/[slug].tsx", "shared"])).toEqual(
		new Set(["page.js", "shared.js", "common.js"]),
	);
});
