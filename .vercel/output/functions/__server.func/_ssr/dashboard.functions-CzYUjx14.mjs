import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { t as createServerRpc } from "./createServerRpc-TAUNrjZd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard.functions-CzYUjx14.js
var getDashboard_createServerFn_handler = createServerRpc({
	id: "367b32358181f96a433e5e7716daa74b5dbcf69e0677716fe7be918df41797ef",
	name: "getDashboard",
	filename: "src/lib/dashboard.functions.ts"
}, (opts) => getDashboard.__executeServer(opts));
var getDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getDashboard_createServerFn_handler, async ({ context }) => {
	const supa = context.supabase;
	const [leads, audits, proposalsSent, proposalsDraft, events, unsubs, recentLeads, recentEvents] = await Promise.all([
		supa.from("leads").select("id", {
			count: "exact",
			head: true
		}),
		supa.from("audits").select("id", {
			count: "exact",
			head: true
		}),
		supa.from("proposals").select("id", {
			count: "exact",
			head: true
		}).eq("status", "sent"),
		supa.from("proposals").select("id", {
			count: "exact",
			head: true
		}).eq("status", "draft"),
		supa.from("email_events").select("id", {
			count: "exact",
			head: true
		}).eq("type", "replied"),
		supa.from("unsubscribes").select("id", {
			count: "exact",
			head: true
		}),
		supa.from("leads").select("id,name,email,company,website,status,score,created_at").order("created_at", { ascending: false }).limit(8),
		supa.from("email_events").select("id,type,occurred_at,lead_id").order("occurred_at", { ascending: false }).limit(10)
	]);
	return {
		counts: {
			leads: leads.count ?? 0,
			audits: audits.count ?? 0,
			sent: proposalsSent.count ?? 0,
			drafts: proposalsDraft.count ?? 0,
			replies: events.count ?? 0,
			unsubs: unsubs.count ?? 0
		},
		recentLeads: recentLeads.data ?? [],
		recentEvents: recentEvents.data ?? []
	};
});
//#endregion
export { getDashboard_createServerFn_handler };
