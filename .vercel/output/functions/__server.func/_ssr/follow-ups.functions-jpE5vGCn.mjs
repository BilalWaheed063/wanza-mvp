import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, o as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-TAUNrjZd.mjs";
import { t as g } from "../_libs/marked.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/follow-ups.functions-jpE5vGCn.js
function pickQuickWin(audit) {
	if (!audit) return null;
	const buckets = [
		audit.top_priority_issues,
		audit.conversion_findings,
		audit.seo_findings,
		audit.design_findings,
		audit.technical_findings,
		audit.top_issues,
		audit.issues
	].filter(Array.isArray);
	for (const b of buckets) {
		const high = b.find((i) => i?.severity === "high");
		if (high?.title) return {
			title: high.title,
			detail: high.detail
		};
	}
	for (const b of buckets) {
		const any = b.find((i) => i?.title);
		if (any?.title) return {
			title: any.title,
			detail: any.detail
		};
	}
	return null;
}
function buildFollowUpContent(parent, audit, lead, step, senderName) {
	const firstName = (lead?.name ?? "").split(" ")[0] || "there";
	const company = lead?.company || lead?.name || lead?.website || "your site";
	const quickWin = pickQuickWin(audit);
	if (step === 1) {
		const win = quickWin?.title ? `One quick win that stood out: ${quickWin.title.toLowerCase()}.` : "Happy to share one quick win that could move the needle fastest.";
		return {
			subject: `Re: ${parent.subject}`,
			body: `Hi ${firstName},

Just floating this back to the top of your inbox in case it got buried.

${win}

Would it be useful if I sent over a short improvement plan you could share with whoever owns ${company}'s website?

Best,
${senderName}`
		};
	}
	if (step === 2) return {
		subject: `Quick question on ${company}'s website`,
		body: `Hi ${firstName},

I'll keep this short — the reason I keep circling back is that a few of the items I flagged earlier (speed on mobile, weak hero, and conversion clarity) tend to be the difference between a site that converts visitors and one that doesn't.

Is improving the website something on your radar in the next month or two?

If it's not the right time, no problem — happy to reconnect later.

Best,
${senderName}`
	};
	return {
		subject: `Closing the loop — ${company}`,
		body: `Hi ${firstName},

I won't keep nudging — just wanted to close the loop politely.

If website improvements come up later this year, feel free to reply to this thread and I'll pick it up from there.

Wishing you a great quarter.

${senderName}`
	};
}
var scheduleFollowUps_createServerFn_handler = createServerRpc({
	id: "35213ad3c2508bd0a8947dbb9e2b2051e2320d195809cff15af1ef1d8a431c70",
	name: "scheduleFollowUps",
	filename: "src/lib/follow-ups.functions.ts"
}, (opts) => scheduleFollowUps.__executeServer(opts));
var scheduleFollowUps = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ proposalId: stringType().uuid() }).parse(d)).handler(scheduleFollowUps_createServerFn_handler, async ({ data, context }) => {
	const { data: parent } = await context.supabase.from("proposals").select("*").eq("id", data.proposalId).maybeSingle();
	if (!parent) throw new Error("Proposal not found");
	const { data: lead } = await context.supabase.from("leads").select("*").eq("id", parent.lead_id).maybeSingle();
	const { data: audit } = parent.audit_id ? await context.supabase.from("audits").select("*").eq("id", parent.audit_id).maybeSingle() : { data: null };
	const { data: profile } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
	const senderName = profile?.sender_name || profile?.full_name || "the team";
	const { data: settings } = await context.supabase.from("settings").select("*").eq("owner_id", context.userId).maybeSingle();
	const days = settings?.follow_up_days ?? [
		3,
		7,
		14
	];
	const steps = [
		1,
		2,
		3
	];
	const rows = await Promise.all(days.slice(0, 3).map(async (d, i) => {
		const when = /* @__PURE__ */ new Date();
		when.setDate(when.getDate() + d);
		const step = steps[i] ?? i + 1;
		const { subject, body } = buildFollowUpContent(parent, audit, lead, step, senderName);
		const html = await g.parse(body);
		return {
			lead_id: parent.lead_id,
			owner_id: context.userId,
			parent_proposal_id: parent.id,
			is_follow_up: true,
			follow_up_step: step,
			followup_stage: step,
			subject,
			body_md: body,
			body_html: html,
			status: "scheduled",
			scheduled_for: when.toISOString(),
			audit_id: parent.audit_id
		};
	}));
	const { error } = await context.supabase.from("proposals").insert(rows);
	if (error) throw new Error(error.message);
	return { count: rows.length };
});
//#endregion
export { scheduleFollowUps_createServerFn_handler };
