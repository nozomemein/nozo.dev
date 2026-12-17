import type { NavigationStateType } from "void/pages-client";
import { config } from "@/lib/site/config";

export function pageView(
	state: NavigationStateType,
	href: string,
	title: string,
	previous: string | null,
) {
	// Void commits the new head and browser history before returning to idle.
	if (state !== "idle") return null;
	const url = new URL(href);
	url.hash = "";
	if (url.origin !== config.site.prodOrigin || url.href === previous)
		return null;
	return { page_location: url.href, page_title: title };
}
