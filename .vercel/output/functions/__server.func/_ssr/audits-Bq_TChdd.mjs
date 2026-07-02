import { o as __toESM } from "../_runtime.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as listAudits, t as analyzeWebsite } from "./audits.functions-DmFge4i8.mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as ExternalLink, c as RefreshCw, f as Link$1 } from "../_libs/lucide-react.mjs";
import { n as PageHeader } from "./app-shell-D_W_A8rJ.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
import { n as scoreColor } from "./AuditReport-D_IUmOI2.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audits-Bq_TChdd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AuditsPage() {
	const list = useServerFn(listAudits);
	const reRun = useServerFn(analyzeWebsite);
	const qc = useQueryClient();
	const { data, isLoading } = useQuery({
		queryKey: ["audits"],
		queryFn: () => list()
	});
	const [busy, setBusy] = (0, import_react.useState)(null);
	async function rerun(leadId) {
		setBusy(leadId);
		try {
			await reRun({ data: { leadId } });
			toast.success("Audit re-run");
			qc.invalidateQueries({ queryKey: ["audits"] });
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Website audits",
		description: "PageSpeed reports across all your leads."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "page-shell",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "overflow-hidden shadow-premium-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm premium-table",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "premium-table-head",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-xs uppercase tracking-[0.14em] text-muted-foreground border-b border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "Company"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "Website"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "Perf"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "SEO"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "A11y"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "BP"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "Lead"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-3",
								children: "Analyzed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-4 py-3" })
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
					className: "divide-y divide-border",
					children: [
						isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 9,
							className: "px-4 py-10 text-center text-muted-foreground",
							children: "Loading…"
						}) }),
						!isLoading && (data ?? []).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 9,
							className: "px-4 py-10 text-center text-muted-foreground",
							children: "No audits yet. Run one from a lead."
						}) }),
						(data ?? []).map((a) => {
							const lead = a.leads ?? {};
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "transition-colors hover:bg-accent/45",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-medium",
										children: lead.company || lead.name || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 max-w-[220px] truncate",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: a.normalized_url ?? a.website_url ?? lead.website,
											target: "_blank",
											rel: "noreferrer",
											className: "text-primary hover:underline",
											children: a.website_url ?? lead.website ?? "—"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `px-4 py-3 font-mono ${scoreColor(a.performance_score)}`,
										children: a.performance_score ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `px-4 py-3 font-mono ${scoreColor(a.seo_score)}`,
										children: a.seo_score ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `px-4 py-3 font-mono ${scoreColor(a.accessibility_score)}`,
										children: a.accessibility_score ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `px-4 py-3 font-mono ${scoreColor(a.best_practices_score)}`,
										children: a.best_practices_score ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 font-mono",
										children: a.score ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3 text-xs text-muted-foreground",
										children: new Date(a.created_at).toLocaleDateString()
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1 justify-end",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													asChild: true,
													size: "sm",
													variant: "outline",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/audits/$id",
														params: { id: a.id },
														children: "View"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													disabled: busy === a.lead_id,
													onClick: () => rerun(a.lead_id),
													title: "Re-run",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" })
												}),
												a.public_report_slug && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													title: "Copy public report",
													onClick: () => {
														navigator.clipboard.writeText(`${window.location.origin}/public-report/${a.public_report_slug}`);
														toast.success("Public link copied");
													},
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													asChild: true,
													title: "Verify on Google",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(a.normalized_url ?? a.website_url ?? lead.website ?? "")}`,
														target: "_blank",
														rel: "noreferrer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })
													})
												})
											]
										})
									})
								]
							}, a.id);
						})
					]
				})]
			})
		})
	})] });
}
//#endregion
export { AuditsPage as component };
