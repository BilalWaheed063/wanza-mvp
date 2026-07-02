import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, o as stringType, t as arrayType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-TAUNrjZd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads.functions-DTHvNBkq.js
var LeadInput = objectType({
	id: stringType().uuid().optional(),
	name: stringType().trim().max(120).optional().nullable(),
	email: stringType().trim().email().max(255),
	phone: stringType().trim().max(40).optional().nullable(),
	company: stringType().trim().max(160).optional().nullable(),
	website: stringType().trim().max(500).optional().nullable(),
	notes: stringType().trim().max(4e3).optional().nullable()
});
var listLeads_createServerFn_handler = createServerRpc({
	id: "77acd1c20769f0aaa93fdea78adabaa9f8b27285e13363740e4c85703e8554bc",
	name: "listLeads",
	filename: "src/lib/leads.functions.ts"
}, (opts) => listLeads.__executeServer(opts));
var listLeads = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listLeads_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("leads").select("*").order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	const leads = data ?? [];
	if (!leads.length) return [];
	const leadIds = leads.map((l) => l.id);
	const [{ data: audits }, { data: proposals }] = await Promise.all([context.supabase.from("audits").select("id, lead_id, score, final_screenshot, public_report_slug, pagespeed_verify_url, performance_score, accessibility_score, best_practices_score, seo_score, mobile_score, desktop_score, summary, top_issues, recommendations, created_at, status, page_title, meta_description").in("lead_id", leadIds).order("created_at", { ascending: false }), context.supabase.from("proposals").select("id, lead_id, subject, body_md, body_html, status, scheduled_for, sent_at, is_follow_up, follow_up_step, created_at, quality_score").in("lead_id", leadIds).order("created_at", { ascending: false })]);
	const auditByLead = /* @__PURE__ */ new Map();
	for (const a of audits ?? []) if (!auditByLead.has(a.lead_id)) auditByLead.set(a.lead_id, a);
	const primaryPropByLead = /* @__PURE__ */ new Map();
	const nextFollowupByLead = /* @__PURE__ */ new Map();
	const lastSentByLead = /* @__PURE__ */ new Map();
	for (const p of proposals ?? []) {
		if (!p.is_follow_up && !primaryPropByLead.has(p.lead_id)) primaryPropByLead.set(p.lead_id, p);
		if (p.status === "sent" && !lastSentByLead.has(p.lead_id)) lastSentByLead.set(p.lead_id, p);
		if (p.is_follow_up && (p.status === "scheduled" || p.status === "approved") && !nextFollowupByLead.has(p.lead_id)) nextFollowupByLead.set(p.lead_id, p);
	}
	return leads.map((l) => ({
		...l,
		latest_audit: auditByLead.get(l.id) ?? null,
		latest_proposal: primaryPropByLead.get(l.id) ?? null,
		last_sent_proposal: lastSentByLead.get(l.id) ?? null,
		next_followup: nextFollowupByLead.get(l.id) ?? null
	}));
});
var getLead_createServerFn_handler = createServerRpc({
	id: "9ba435182af651646a6e2c0c517332c38983db18d8dcda7e337e568b2e110db4",
	name: "getLead",
	filename: "src/lib/leads.functions.ts"
}, (opts) => getLead.__executeServer(opts));
var getLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(getLead_createServerFn_handler, async ({ data, context }) => {
	const { data: lead, error } = await context.supabase.from("leads").select("*").eq("id", data.id).maybeSingle();
	if (error) throw new Error(error.message);
	if (!lead) throw new Error("Lead not found");
	const [{ data: audits }, { data: proposals }, { data: events }] = await Promise.all([
		context.supabase.from("audits").select("*").eq("lead_id", data.id).order("created_at", { ascending: false }),
		context.supabase.from("proposals").select("*").eq("lead_id", data.id).order("created_at", { ascending: false }),
		context.supabase.from("email_events").select("*").eq("lead_id", data.id).order("occurred_at", { ascending: false }).limit(50)
	]);
	return {
		lead,
		audits: audits ?? [],
		proposals: proposals ?? [],
		events: events ?? []
	};
});
var upsertLead_createServerFn_handler = createServerRpc({
	id: "fa19cced666a11f79adfb2ffc17297cd48327e97e14007d1ede2f636fe2a6abd",
	name: "upsertLead",
	filename: "src/lib/leads.functions.ts"
}, (opts) => upsertLead.__executeServer(opts));
var upsertLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => LeadInput.parse(d)).handler(upsertLead_createServerFn_handler, async ({ data, context }) => {
	const payload = {
		...data,
		owner_id: context.userId
	};
	const { data: row, error } = data.id ? await context.supabase.from("leads").update(payload).eq("id", data.id).select().single() : await context.supabase.from("leads").insert(payload).select().single();
	if (error) throw new Error(error.message);
	let auditQueued = false;
	if (!data.id && row?.website) {
		await context.supabase.from("leads").update({ audit_status: "pending" }).eq("id", row.id);
		auditQueued = true;
		const { autoAuditAndDraft } = await import("./automation.server-DCGvXXj9.mjs");
		try {
			await autoAuditAndDraft(context.supabase, context.userId, row.id);
		} catch (e) {
			console.error("auto audit+draft failed for lead", row.id, e);
		}
	}
	return {
		...row,
		audit_queued: auditQueued
	};
});
var deleteLead_createServerFn_handler = createServerRpc({
	id: "a2d83a89925a8e6fc39241e2456466dcf5d6d586aa004c0da5480d8504e9bcbb",
	name: "deleteLead",
	filename: "src/lib/leads.functions.ts"
}, (opts) => deleteLead.__executeServer(opts));
var deleteLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(deleteLead_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("leads").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var bulkDeleteLeads_createServerFn_handler = createServerRpc({
	id: "cbb0c0c93bb8dc85402309c16bd67dc6ba3a3af79d1efa54a0c94d510272408d",
	name: "bulkDeleteLeads",
	filename: "src/lib/leads.functions.ts"
}, (opts) => bulkDeleteLeads.__executeServer(opts));
var bulkDeleteLeads = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ ids: arrayType(stringType().uuid()).min(1) }).parse(d)).handler(bulkDeleteLeads_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("leads").delete().in("id", data.ids);
	if (error) throw new Error(error.message);
	return {
		ok: true,
		count: data.ids.length
	};
});
var bulkImportLeads_createServerFn_handler = createServerRpc({
	id: "12f216bc5c1b702aaccd11004c7ef1cff372f0156c3a03432f12d64903838349",
	name: "bulkImportLeads",
	filename: "src/lib/leads.functions.ts"
}, (opts) => bulkImportLeads.__executeServer(opts));
var bulkImportLeads = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ leads: arrayType(LeadInput.omit({ id: true })).min(1).max(2e3) }).parse(d)).handler(bulkImportLeads_createServerFn_handler, async ({ data, context }) => {
	const rows = data.leads.map((l) => ({
		...l,
		owner_id: context.userId
	}));
	const { data: inserted, error } = await context.supabase.from("leads").insert(rows).select("id, website");
	if (error) throw new Error(error.message);
	const withSite = (inserted ?? []).filter((r) => r.website);
	if (withSite.length) await context.supabase.from("leads").update({ audit_status: "pending" }).in("id", withSite.map((r) => r.id));
	const { autoAuditAndDraft } = await import("./automation.server-DCGvXXj9.mjs");
	const ids = withSite.map((r) => r.id).slice(0, 10);
	let processed = 0;
	for (const id of ids) try {
		await autoAuditAndDraft(context.supabase, context.userId, id);
		processed += 1;
	} catch (e) {
		console.error("bulk audit failed for", id, e);
	}
	return {
		count: inserted?.length ?? 0,
		autoProcessed: processed,
		auditsQueued: withSite.length
	};
});
//#endregion
export { bulkDeleteLeads_createServerFn_handler, bulkImportLeads_createServerFn_handler, deleteLead_createServerFn_handler, getLead_createServerFn_handler, listLeads_createServerFn_handler, upsertLead_createServerFn_handler };
