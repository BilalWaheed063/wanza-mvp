import { _ as useNavigate, g as Link, l as useRouterState, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-CoQXQe4a.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { d as LogOut, g as FileText, h as Gauge, o as Settings, p as LayoutDashboard, r as Users, t as Zap, w as Sparkles } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app-shell-D_W_A8rJ.js
var import_jsx_runtime = require_jsx_runtime();
var nav = [
	{
		to: "/dashboard",
		label: "Dashboard",
		icon: LayoutDashboard
	},
	{
		to: "/leads",
		label: "Leads",
		icon: Users
	},
	{
		to: "/audits",
		label: "Audits",
		icon: Gauge
	},
	{
		to: "/templates",
		label: "Templates",
		icon: FileText
	},
	{
		to: "/settings",
		label: "Settings",
		icon: Settings
	}
];
function AppShell({ children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const qc = useQueryClient();
	const router = useRouter();
	const navigate = useNavigate();
	async function signOut() {
		await qc.cancelQueries();
		qc.clear();
		await supabase.auth.signOut();
		router.invalidate();
		navigate({
			to: "/auth",
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex app-canvas text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "sticky top-0 hidden h-screen w-72 shrink-0 border-r border-sidebar-border bg-sidebar/90 bg-[image:var(--gradient-sidebar)] text-sidebar-foreground backdrop-blur-2xl lg:flex lg:flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pt-7 pb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative h-11 w-11 rounded-2xl bg-[image:var(--gradient-primary)] shadow-glow flex items-center justify-center overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 soft-grid opacity-20" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "relative h-5 w-5 text-primary-foreground",
								strokeWidth: 2.5
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "leading-tight",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-display text-[16px] font-semibold tracking-tight text-foreground",
								children: "AI Outreach Pro"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-muted-foreground tracking-[0.16em] uppercase",
								children: "Audit CRM"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-7 rounded-2xl border border-primary/15 bg-primary-soft/70 p-4 shadow-premium-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-semibold text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3.5 w-3.5" }), " Live outreach engine"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs leading-relaxed text-muted-foreground",
							children: "Audit leads, generate proposals, and move warm prospects into follow-up automatically."
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 mb-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80 font-semibold",
					children: "Workspace"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 px-4 space-y-1.5",
					children: nav.map((n) => {
						const active = pathname === n.to || pathname.startsWith(n.to + "/");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: n.to,
							className: `group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all ${active ? "bg-card text-primary shadow-premium-md ring-1 ring-primary/10" : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"}`,
							children: [
								active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-primary" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `flex h-8 w-8 items-center justify-center rounded-xl transition-all ${active ? "bg-primary-soft text-primary" : "bg-muted/70 text-muted-foreground group-hover:bg-card group-hover:text-foreground"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(n.icon, {
										className: "h-[17px] w-[17px]",
										strokeWidth: 2.15
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: n.label })
							]
						}, n.to);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 border-t border-sidebar-border mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: signOut,
						className: "flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-colors cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-8 w-8 items-center justify-center rounded-xl bg-muted/70",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
								className: "h-[17px] w-[17px]",
								strokeWidth: 2.15
							})
						}), "Sign out"]
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0 overflow-x-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:hidden sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/dashboard",
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-9 w-9 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-sm font-semibold",
							children: "AI Outreach Pro"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: signOut,
						className: "rounded-xl p-2 text-muted-foreground hover:bg-accent hover:text-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex gap-1 overflow-x-auto px-3 pb-3",
					children: nav.map((n) => {
						const active = pathname === n.to || pathname.startsWith(n.to + "/");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: n.to,
							className: `inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(n.icon, { className: "h-3.5 w-3.5" }),
								" ",
								n.label
							]
						}, n.to);
					})
				})]
			}), children]
		})]
	});
}
function PageHeader({ title, description, actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-border/80 bg-card/72 backdrop-blur-xl",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-6 py-6 md:px-10 md:py-7 flex flex-col gap-4 md:flex-row md:items-start md:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-2 inline-flex items-center rounded-full border border-primary/15 bg-primary-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary",
						children: "Workspace"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-display text-[28px] md:text-[32px] leading-tight font-semibold text-foreground",
						children: title
					}),
					description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-2 max-w-2xl",
						children: description
					})
				]
			}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 shrink-0 flex-wrap",
				children: actions
			})]
		})
	});
}
//#endregion
export { PageHeader as n, AppShell as t };
