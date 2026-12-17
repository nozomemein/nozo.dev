import { expect, test } from "bun:test";
import { pageView } from "@/lib/site/page-view";

test("waits for navigation to finish and keeps the browser URL including query parameters", () => {
	const href = "https://nozo.dev/blog/hello?utm_source=local";
	const previous = "https://nozo.dev/blog";
	expect(pageView("loading", href, "Blog", previous)).toBeNull();
	expect(pageView("idle", href, "Hello", previous)).toEqual({
		page_location: href,
		page_title: "Hello",
	});
	expect(pageView("idle", href, "Hello", href)).toBeNull();
	expect(pageView("idle", `${href}#footnote`, "Hello", href)).toBeNull();
	expect(pageView("idle", previous, "Blog", href)?.page_title).toBe("Blog");
});

test("only tracks the production origin and retains the requested path on 404s", () => {
	for (const origin of ["http://localhost:3000", "https://preview.nozo.dev"]) {
		expect(pageView("idle", origin, "Home", null)).toBeNull();
	}
	const href = "https://nozo.dev/not-found";
	expect(pageView("idle", href, "404", null)?.page_location).toBe(href);
});
