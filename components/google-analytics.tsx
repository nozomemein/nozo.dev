import { useNavigation } from "@void/react";
import { useEffect, useRef } from "react";
import { pageView } from "@/lib/site/page-view";

const measurementId = "G-BVCVM7BMVH";

function initializeAnalytics() {
	const analytics = window as Window & { dataLayer?: IArguments[] };
	analytics.dataLayer ??= [];
	const queue = analytics.dataLayer;
	function gtag(..._args: unknown[]) {
		// biome-ignore lint/complexity/noArguments: gtag expects commands as arguments objects.
		queue.push(arguments);
	}
	gtag("js", new Date());
	gtag("config", measurementId, { send_page_view: false });
	const script = document.createElement("script");
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
	document.head.append(script);
	return gtag;
}

let gtag: ReturnType<typeof initializeAnalytics> | undefined;

export function GoogleAnalytics() {
	const { state } = useNavigation();
	const lastPage = useRef<string | null>(null);

	useEffect(() => {
		const event = pageView(
			state,
			window.location.href,
			document.title,
			lastPage.current,
		);
		if (!event) return;
		lastPage.current = event.page_location;
		gtag ??= initializeAnalytics();
		gtag("event", "page_view", event);
	}, [state]);
	return null;
}
