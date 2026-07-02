import { o as __toESM } from "../_runtime.mjs";
import { M as redirect, c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, m as createFileRoute, p as lazyRouteComponent, s as Scripts, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-CoQXQe4a.mjs";
import { n as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { n as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/router-X4m8PnyM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
var styles_default = "/assets/styles-CxUntjYY.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$16 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "AI Outreach Pro" },
			{
				name: "description",
				content: "AI-powered website audits, proposals, and automated follow-up for outreach teams."
			},
			{
				name: "author",
				content: "AI Outreach Pro"
			},
			{
				property: "og:title",
				content: "AI Outreach Pro"
			},
			{
				property: "og:description",
				content: "AI-powered website audits, proposals, and automated follow-up for outreach teams."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary"
			},
			{
				name: "twitter:site",
				content: "@studio"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "bg-background text-foreground",
			children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})]
		})]
	});
}
function RootComponent() {
	const { queryClient } = Route$16.useRouteContext();
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		const { data: sub } = supabase.auth.onAuthStateChange((event) => {
			if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
			router.invalidate();
			if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
		});
		return () => sub.subscription.unsubscribe();
	}, [router, queryClient]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
			richColors: true,
			theme: "light",
			position: "top-right"
		})]
	});
}
var $$splitComponentImporter$11 = () => import("./auth-P0MbQCFs.mjs");
var Route$15 = createFileRoute("/auth")({
	head: () => ({ meta: [{ title: "Sign in — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./route-2MG1sjA9.mjs");
var Route$14 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/auth" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./routes-BTRoTG3Z.mjs");
var Route$13 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "AI Outreach Pro — Website audits & proposal follow-up" },
		{
			name: "description",
			content: "Upload leads, audit their websites, generate AI proposals, send and follow up automatically."
		},
		{
			property: "og:title",
			content: "AI Outreach Pro — Website audits & proposal follow-up"
		},
		{
			property: "og:description",
			content: "Upload leads, audit their websites, generate AI proposals, send and follow up automatically."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./unsubscribe._token-BKaPFM0W.mjs");
var Route$12 = createFileRoute("/unsubscribe/$token")({
	head: () => ({ meta: [{ title: "Unsubscribed" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./public-report._slug-Dxqwk2ag.mjs");
var Route$11 = createFileRoute("/public-report/$slug")({
	head: () => ({ meta: [
		{ title: "Website audit report" },
		{
			name: "description",
			content: "Free PageSpeed-based website audit report."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./templates-Cl9wcCko.mjs");
var Route$10 = createFileRoute("/_authenticated/templates")({
	head: () => ({ meta: [{ title: "Templates — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./settings-C0c5liPe.mjs");
var Route$9 = createFileRoute("/_authenticated/settings")({
	head: () => ({ meta: [{ title: "Settings — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./leads-DSobLTo4.mjs");
var Route$8 = createFileRoute("/_authenticated/leads")({
	head: () => ({ meta: [{ title: "Leads — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./dashboard-C8XHm_yn.mjs");
var Route$7 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [{ title: "Dashboard — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./audits-Bq_TChdd.mjs");
var Route$6 = createFileRoute("/_authenticated/audits")({
	head: () => ({ meta: [{ title: "Audits — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./leads._id-Dhgv8bmG.mjs");
var Route$5 = createFileRoute("/_authenticated/leads/$id")({
	head: () => ({ meta: [{ title: "Lead — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./audits._id-DJpd_p_k.mjs");
var Route$4 = createFileRoute("/_authenticated/audits/$id")({
	head: () => ({ meta: [{ title: "Audit report — AI Outreach Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var TYPE_MAP = {
	"email.delivered": "delivered",
	"email.bounced": "bounced",
	"email.opened": "opened",
	"email.clicked": "clicked",
	"email.complained": "bounced"
};
var Route$3 = createFileRoute("/api/public/webhooks/resend")({ server: { handlers: { POST: async ({ request }) => {
	const body = await request.json().catch(() => null);
	if (!body || !body.type) return new Response("bad request", { status: 400 });
	const type = TYPE_MAP[body.type];
	if (!type) return new Response("ignored");
	const resendId = body.data?.email_id;
	if (!resendId) return new Response("no id");
	const { supabaseAdmin } = await import("./client.server-Bw6iWMJ-.mjs");
	const { data: p } = await supabaseAdmin.from("proposals").select("id,lead_id,owner_id").eq("resend_id", resendId).maybeSingle();
	if (!p) return new Response("no match");
	await supabaseAdmin.from("email_events").insert({
		proposal_id: p.id,
		lead_id: p.lead_id,
		owner_id: p.owner_id,
		type,
		payload: body
	});
	return Response.json({ ok: true });
} } } });
var Route$2 = createFileRoute("/api/public/unsubscribe/$token")({ server: { handlers: {
	POST: async ({ params }) => {
		const { supabaseAdmin } = await import("./client.server-Bw6iWMJ-.mjs");
		const { data: lead } = await supabaseAdmin.from("leads").select("id,email,owner_id").eq("unsubscribe_token", params.token).maybeSingle();
		if (!lead) return new Response("not found", { status: 404 });
		await supabaseAdmin.from("unsubscribes").upsert({
			email: lead.email,
			lead_id: lead.id,
			owner_id: lead.owner_id,
			reason: "one-click"
		}, { onConflict: "owner_id,email" });
		await supabaseAdmin.from("leads").update({ status: "unsubscribed" }).eq("id", lead.id);
		await supabaseAdmin.from("email_events").insert({
			lead_id: lead.id,
			owner_id: lead.owner_id,
			type: "unsubscribed",
			payload: { token: params.token }
		});
		return new Response("ok");
	},
	GET: async ({ params }) => {
		const { supabaseAdmin } = await import("./client.server-Bw6iWMJ-.mjs");
		const { data: lead } = await supabaseAdmin.from("leads").select("id,email,owner_id").eq("unsubscribe_token", params.token).maybeSingle();
		if (!lead) return new Response("not found", { status: 404 });
		await supabaseAdmin.from("unsubscribes").upsert({
			email: lead.email,
			lead_id: lead.id,
			owner_id: lead.owner_id,
			reason: "one-click"
		}, { onConflict: "owner_id,email" });
		await supabaseAdmin.from("leads").update({ status: "unsubscribed" }).eq("id", lead.id);
		return new Response("Unsubscribed.");
	}
} } });
/**
* Drains up to N leads stuck in audit_status = 'pending' by running their
* audit. Called by pg_cron every few minutes (or manually for testing).
* Safe to invoke repeatedly — re-uses recent audits via ensureRecentAuditForLead.
*/
var Route$1 = createFileRoute("/api/public/cron/process-pending-audits")({ server: { handlers: { POST: async ({ request }) => {
	const apiKey = request.headers.get("apikey");
	const expected = process.env.SUPABASE_PUBLISHABLE_KEY;
	if (!expected || apiKey !== expected) return new Response("unauthorized", { status: 401 });
	const { supabaseAdmin } = await import("./client.server-Bw6iWMJ-.mjs");
	const { ensureRecentAuditForLead } = await import("./audits.functions-DmFge4i8.mjs").then((n) => n.n);
	const { data: pending } = await supabaseAdmin.from("leads").select("id, owner_id, website").eq("audit_status", "pending").not("website", "is", null).limit(10);
	const processed = [];
	for (const lead of pending ?? []) try {
		await ensureRecentAuditForLead(supabaseAdmin, lead.owner_id, lead.id, "cron");
		processed.push(lead.id);
	} catch (e) {
		console.error("pending audit failed", lead.id, e);
	}
	return Response.json({
		ok: true,
		processed: processed.length,
		queued: (pending ?? []).length
	});
} } } });
var Route = createFileRoute("/api/public/cron/daily")({ server: { handlers: { POST: async ({ request }) => {
	const apiKey = request.headers.get("apikey");
	const expected = process.env.SUPABASE_PUBLISHABLE_KEY;
	if (!expected || apiKey !== expected) return new Response("unauthorized", { status: 401 });
	const { supabaseAdmin } = await import("./client.server-Bw6iWMJ-.mjs");
	const { sendEmailViaResend, buildEmailHtml, getCompanyFromAddress, getCompanyReplyTo } = await import("./email.server-eLN51J9j.mjs");
	const now = /* @__PURE__ */ new Date();
	const hour = now.getUTCHours();
	const day = now.getUTCDay();
	const { data: due } = await supabaseAdmin.from("proposals").select("*, leads:lead_id(*)").in("status", ["approved", "scheduled"]).lte("scheduled_for", now.toISOString()).limit(200);
	const sent = [];
	const skipped = [];
	for (const p of due ?? []) {
		const lead = p.leads;
		if (!lead || lead.status === "unsubscribed") {
			skipped.push({
				id: p.id,
				why: "lead unsubscribed"
			});
			continue;
		}
		const { data: profile } = await supabaseAdmin.from("profiles").select("*").eq("id", p.owner_id).maybeSingle();
		const { data: settings } = await supabaseAdmin.from("settings").select("*").eq("owner_id", p.owner_id).maybeSingle();
		if (settings) {
			if (!settings.weekends_enabled && (day === 0 || day === 6)) {
				skipped.push({
					id: p.id,
					why: "weekend"
				});
				continue;
			}
			if (hour < settings.send_window_start || hour >= settings.send_window_end) {
				skipped.push({
					id: p.id,
					why: "outside window"
				});
				continue;
			}
			const since = /* @__PURE__ */ new Date();
			since.setUTCHours(0, 0, 0, 0);
			const { count } = await supabaseAdmin.from("proposals").select("id", {
				count: "exact",
				head: true
			}).eq("owner_id", p.owner_id).eq("status", "sent").gte("sent_at", since.toISOString());
			if ((count ?? 0) >= settings.daily_send_cap) {
				skipped.push({
					id: p.id,
					why: "daily cap"
				});
				continue;
			}
		}
		const { data: unsub } = await supabaseAdmin.from("unsubscribes").select("id").eq("email", lead.email).eq("owner_id", p.owner_id).maybeSingle();
		if (unsub) {
			skipped.push({
				id: p.id,
				why: "unsubscribed"
			});
			continue;
		}
		const unsubUrl = `${(process.env.SITE_URL || process.env.VITE_SITE_URL || "https://app.lovable.dev").replace(/\/$/, "")}/unsubscribe/${lead.unsubscribe_token}`;
		const from = getCompanyFromAddress(profile?.sender_name || profile?.full_name);
		const replyTo = getCompanyReplyTo(profile?.sender_email);
		const html = buildEmailHtml(p.body_html, unsubUrl, settings?.signature ?? profile?.signature);
		try {
			const { id: resendId } = await sendEmailViaResend({
				from,
				to: lead.email,
				subject: p.subject,
				html,
				text: p.body_md,
				replyTo,
				headers: { "List-Unsubscribe": `<${unsubUrl}>` }
			});
			const t = (/* @__PURE__ */ new Date()).toISOString();
			await supabaseAdmin.from("proposals").update({
				status: "sent",
				sent_at: t,
				resend_id: resendId
			}).eq("id", p.id);
			await supabaseAdmin.from("leads").update({
				status: "contacted",
				last_contacted_at: t
			}).eq("id", lead.id);
			await supabaseAdmin.from("email_events").insert({
				proposal_id: p.id,
				lead_id: lead.id,
				owner_id: p.owner_id,
				type: "sent",
				payload: {
					resend_id: resendId,
					via: "cron"
				}
			});
			sent.push(p.id);
		} catch (e) {
			const msg = e instanceof Error ? e.message : String(e);
			await supabaseAdmin.from("proposals").update({
				status: "failed",
				error: msg
			}).eq("id", p.id);
			await supabaseAdmin.from("email_events").insert({
				proposal_id: p.id,
				lead_id: lead.id,
				owner_id: p.owner_id,
				type: "failed",
				payload: { error: msg }
			});
		}
	}
	return Response.json({
		ok: true,
		sent: sent.length,
		skipped: skipped.length,
		total: due?.length ?? 0
	});
} } } });
var AuthRoute = Route$15.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$16
});
var AuthenticatedRouteRoute = Route$14.update({
	id: "/_authenticated",
	getParentRoute: () => Route$16
});
var IndexRoute = Route$13.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$16
});
var UnsubscribeTokenRoute = Route$12.update({
	id: "/unsubscribe/$token",
	path: "/unsubscribe/$token",
	getParentRoute: () => Route$16
});
var PublicReportSlugRoute = Route$11.update({
	id: "/public-report/$slug",
	path: "/public-report/$slug",
	getParentRoute: () => Route$16
});
var AuthenticatedTemplatesRoute = Route$10.update({
	id: "/templates",
	path: "/templates",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSettingsRoute = Route$9.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedLeadsRoute = Route$8.update({
	id: "/leads",
	path: "/leads",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoute = Route$7.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAuditsRoute = Route$6.update({
	id: "/audits",
	path: "/audits",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedLeadsIdRoute = Route$5.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => AuthenticatedLeadsRoute
});
var AuthenticatedAuditsIdRoute = Route$4.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => AuthenticatedAuditsRoute
});
var ApiPublicWebhooksResendRoute = Route$3.update({
	id: "/api/public/webhooks/resend",
	path: "/api/public/webhooks/resend",
	getParentRoute: () => Route$16
});
var ApiPublicUnsubscribeTokenRoute = Route$2.update({
	id: "/api/public/unsubscribe/$token",
	path: "/api/public/unsubscribe/$token",
	getParentRoute: () => Route$16
});
var ApiPublicCronProcessPendingAuditsRoute = Route$1.update({
	id: "/api/public/cron/process-pending-audits",
	path: "/api/public/cron/process-pending-audits",
	getParentRoute: () => Route$16
});
var ApiPublicCronDailyRoute = Route.update({
	id: "/api/public/cron/daily",
	path: "/api/public/cron/daily",
	getParentRoute: () => Route$16
});
var AuthenticatedAuditsRouteChildren = { AuthenticatedAuditsIdRoute };
var AuthenticatedAuditsRouteWithChildren = AuthenticatedAuditsRoute._addFileChildren(AuthenticatedAuditsRouteChildren);
var AuthenticatedLeadsRouteChildren = { AuthenticatedLeadsIdRoute };
var AuthenticatedRouteRouteChildren = {
	AuthenticatedAuditsRoute: AuthenticatedAuditsRouteWithChildren,
	AuthenticatedDashboardRoute,
	AuthenticatedLeadsRoute: AuthenticatedLeadsRoute._addFileChildren(AuthenticatedLeadsRouteChildren),
	AuthenticatedSettingsRoute,
	AuthenticatedTemplatesRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AuthRoute,
	PublicReportSlugRoute,
	UnsubscribeTokenRoute,
	ApiPublicCronDailyRoute,
	ApiPublicCronProcessPendingAuditsRoute,
	ApiPublicUnsubscribeTokenRoute,
	ApiPublicWebhooksResendRoute
};
var routeTree = Route$16._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
