import { createProcessor } from "@mdx-js/mdx";
import type { Root } from "mdast";
import type { MdxJsxFlowElement, MdxJsxTextElement } from "mdast-util-mdx-jsx";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import type { LinkPreviewCache } from "../link-preview/types";

const processor = createProcessor({ remarkPlugins: [remarkGfm] });

function visitLinkCards(
	tree: Root,
	onCard: (href: string, node: MdxJsxFlowElement | MdxJsxTextElement) => void,
) {
	visit(tree, (node) => {
		if (
			(node.type !== "mdxJsxFlowElement" &&
				node.type !== "mdxJsxTextElement") ||
			node.name !== "LinkCard"
		)
			return;
		for (const attribute of node.attributes) {
			if (
				attribute.type === "mdxJsxAttribute" &&
				attribute.name === "href" &&
				typeof attribute.value === "string"
			) {
				onCard(attribute.value, node);
				return;
			}
		}
	});
}

export function extractLinkCardHrefs(content: string): string[] {
	const hrefs = new Set<string>();
	visitLinkCards(processor.parse(content), (href) => hrefs.add(href));
	return [...hrefs];
}

// Only embed the fields used by each rendered card. The cache may contain old or unpublished links.
export function remarkLinkPreviews(cache: LinkPreviewCache) {
	return (tree: Root) => {
		visitLinkCards(tree, (href, node) => {
			const preview = cache[href];
			if (!preview) return;
			for (const name of [
				"title",
				"description",
				"image",
				"siteName",
			] as const) {
				const value = preview[name];
				if (value)
					node.attributes.push({ type: "mdxJsxAttribute", name, value });
			}
		});
	};
}
