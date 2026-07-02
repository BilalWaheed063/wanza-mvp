import { v as useParams } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getPublicReport } from "./audits.functions-DmFge4i8.mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
import { t as AuditReport } from "./AuditReport-D_IUmOI2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/public-report._slug-Dxqwk2ag.js
var import_jsx_runtime = require_jsx_runtime();
function PublicReport() {
	const { slug } = useParams({ from: "/public-report/$slug" });
	const get = useServerFn(getPublicReport);
	const { data, isLoading, error } = useQuery({
		queryKey: ["public-report", slug],
		queryFn: () => get({ data: { slug } }),
		retry: false
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-12 text-center text-muted-foreground",
		children: "Loading report…"
	});
	if (error || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "p-10 text-center max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-lg font-semibold mb-1",
				children: "Report not found"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "This audit link is invalid, expired, or has been made private."
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-border px-8 py-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-5xl mx-auto flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs uppercase tracking-wider text-muted-foreground",
							children: "Website audit report"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-semibold truncate",
							children: data.page_title || data.website_url
						})]
					}), data.pagespeed_verify_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: data.pagespeed_verify_url,
							target: "_blank",
							rel: "noreferrer",
							children: "Verify on Google PageSpeed"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "max-w-5xl mx-auto px-8 py-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditReport, {
					audit: data,
					isPublicView: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "p-6 mt-8 text-center bg-primary-soft border-primary/20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-semibold",
						children: "Need help improving this website?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1 max-w-xl mx-auto",
						children: "We help teams fix performance, accessibility, and SEO issues like the ones above — usually within a single sprint."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "text-center text-xs text-muted-foreground py-6 border-t border-border",
				children: "Audit generated via Google PageSpeed Insights."
			})
		]
	});
}
//#endregion
export { PublicReport as component };
