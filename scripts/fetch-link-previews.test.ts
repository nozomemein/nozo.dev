import { expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { extractLinkCardUrls } from "./fetch-link-previews";

test("only fetches literal cards from published MDX", () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-cards-"));
	try {
		const write = (slug: string, status: string, body: string) => {
			fs.writeFileSync(
				path.join(dir, `${slug}.mdx`),
				`---\ntitle: Example\ndescription: Demo\ndate: "2026-01-01"\n${status}\n---\n${body}`,
			);
		};
		const hidden = '<LinkCard href="https://example.invalid/hidden" />';
		write("_ignored", "", hidden);
		write("draft", "status: 'draft' # unfinished", hidden);
		write("broken", "status: draft", "<unfinished");
		write(
			"public",
			'status: "published"',
			[
				"```mdx",
				hidden,
				"```",
				"",
				`\`${hidden}\``,
				"",
				'<LinkCard href="https://example.invalid/public" />',
			].join("\n"),
		);
		write("default", "", '<LinkCard href="https://example.invalid/default" />');
		expect(extractLinkCardUrls(dir).sort()).toEqual([
			"https://example.invalid/default",
			"https://example.invalid/public",
		]);
	} finally {
		fs.rmSync(dir, { recursive: true });
	}
});
