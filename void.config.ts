import { defineConfig } from "void/config";
import { config } from "./lib/site/config";

export default defineConfig({
	output: "static",
	cloudflare: {
		name: "nozodev",
		compatibility_date: "2026-01-31",
		assets: {
			directory: "./out",
			not_found_handling: "404-page",
			html_handling: "auto-trailing-slash",
		},
		env: {
			preview: { vars: { DEPLOY_ENV: "preview" } },
			production: {
				name: "nozodev",
				vars: { DEPLOY_ENV: "production" },
			},
		},
	},
	head: {
		title: config.site.name,
		htmlAttrs: { lang: "ja" },
		link: [
			{ rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
			{
				rel: "icon",
				href: "/favicon-96x96.png",
				type: "image/png",
				sizes: "96x96",
			},
			{
				rel: "icon",
				href: "/favicon.svg",
				type: "image/svg+xml",
				sizes: "any",
			},
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png",
				sizes: "180x180",
			},
			{ rel: "manifest", href: "/site.webmanifest" },
		],
		meta: [
			{ charset: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ name: "description", content: config.site.description },
			{ name: "robots", content: "index, follow" },
		],
	},
});
