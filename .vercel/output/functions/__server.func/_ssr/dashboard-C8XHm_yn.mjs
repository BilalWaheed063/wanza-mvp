import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { C as Activity, b as ArrowUpRight, g as FileText, h as Gauge, i as UserMinus, l as MessageSquare, r as Users, s as Send } from "../_libs/lucide-react.mjs";
import { n as PageHeader } from "./app-shell-D_W_A8rJ.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-C8XHm_yn.js
var import_jsx_runtime = require_jsx_runtime();
var getDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("367b32358181f96a433e5e7716daa74b5dbcf69e0677716fe7be918df41797ef"));
function DashboardPage() {
	const fn = useServerFn(getDashboard);
	const { data, isLoading } = useQuery({
		queryKey: ["dashboard"],
		queryFn: () => fn()
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Dashboard",
		description: "Monitor your outreach pipeline, website audits, proposals, and follow-up activity from one premium workspace."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "page-shell min-h-[calc(100vh-118px)] space-y-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "grid gap-4 xl:grid-cols-[1fr_360px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4",
				children: [
					{
						k: "leads",
						label: "Leads",
						icon: Users,
						accent: "text-primary",
						bg: "bg-primary-soft"
					},
					{
						k: "audits",
						label: "Audits run",
						icon: Gauge,
						accent: "text-success",
						bg: "bg-success/10"
					},
					{
						k: "sent",
						label: "Emails sent",
						icon: Send,
						accent: "text-primary",
						bg: "bg-primary-soft"
					},
					{
						k: "drafts",
						label: "Drafts",
						icon: FileText,
						accent: "text-warning",
						bg: "bg-warning/10"
					},
					{
						k: "replies",
						label: "Replies",
						icon: MessageSquare,
						accent: "text-success",
						bg: "bg-success/10"
					},
					{
						k: "unsubs",
						label: "Unsubs",
						icon: UserMinus,
						accent: "text-muted-foreground",
						bg: "bg-muted"
					}
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "group relative overflow-hidden p-5 hover:-translate-y-1 hover:shadow-premium-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-x-0 top-0 h-1 bg-[image:var(--gradient-primary)] opacity-0 transition-opacity group-hover:opacity-100" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-10 h-10 rounded-2xl ${t.bg} ${t.accent} flex items-center justify-center shadow-premium-sm`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, {
									className: "w-[18px] h-[18px]",
									strokeWidth: 2.25
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-muted px-2 py-1 text-[10px] font-mono text-muted-foreground",
								children: "LIVE"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-5 font-semibold",
							children: t.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-display text-[30px] font-semibold tracking-tight mt-1 text-foreground",
							children: isLoading ? "—" : data?.counts[t.k] ?? 0
						})
					]
				}, t.k))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "relative overflow-hidden p-6 bg-[image:var(--gradient-soft)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-11 w-11 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-display text-lg font-semibold",
							children: "Outreach health"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: "Lead generation workflow is ready."
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mt-6 grid grid-cols-3 gap-3 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-card/75 p-3 shadow-premium-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-display text-xl font-semibold",
									children: isLoading ? "—" : data?.counts.drafts ?? 0
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-wider text-muted-foreground",
									children: "Drafts"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-card/75 p-3 shadow-premium-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-display text-xl font-semibold",
									children: isLoading ? "—" : data?.counts.sent ?? 0
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-wider text-muted-foreground",
									children: "Sent"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-card/75 p-3 shadow-premium-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-display text-xl font-semibold",
									children: isLoading ? "—" : data?.counts.replies ?? 0
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-wider text-muted-foreground",
									children: "Replies"
								})]
							})
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-end justify-between mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-display text-2xl font-semibold text-foreground",
				children: "Recent leads"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mt-1",
				children: "Latest additions to your outreach pipeline."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/leads",
				className: "text-sm text-primary font-semibold hover:underline inline-flex items-center gap-1",
				children: ["View all ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-3.5 h-3.5" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "overflow-hidden",
			children: [(data?.recentLeads ?? []).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-10 text-sm text-muted-foreground text-center",
				children: [
					"No leads yet.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/leads",
						className: "text-primary font-semibold hover:underline ml-1",
						children: "Add your first →"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-border",
				children: (data?.recentLeads ?? []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/leads/$id",
					params: { id: l.id },
					className: "flex items-center justify-between px-5 py-4 hover:bg-accent/55 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-semibold text-foreground truncate",
							children: l.name || l.email
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground mt-0.5 truncate",
							children: l.company || l.website || l.email
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono uppercase text-[10px] tracking-wider text-muted-foreground",
							children: l.status
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `px-2.5 py-1 rounded-lg font-mono font-semibold ${l.score == null ? "bg-muted text-muted-foreground" : l.score >= 70 ? "bg-primary-soft text-primary" : l.score >= 40 ? "bg-warning/15 text-warning" : "bg-destructive/15 text-destructive"}`,
							children: l.score ?? "—"
						})]
					})]
				}, l.id))
			})]
		})] })]
	})] });
}
//#endregion
export { DashboardPage as component };
