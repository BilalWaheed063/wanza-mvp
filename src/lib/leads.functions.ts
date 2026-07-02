import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const LeadInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(160).optional().nullable(),
  website: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(4000).optional().nullable(),
});

export const listLeads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const leads = data ?? [];
    if (!leads.length) return [];
    const leadIds = leads.map((l: any) => l.id);

    const [{ data: audits }, { data: proposals }] = await Promise.all([
      context.supabase
        .from("audits")
        .select("id, lead_id, score, final_screenshot, public_report_slug, pagespeed_verify_url, performance_score, accessibility_score, best_practices_score, seo_score, mobile_score, desktop_score, summary, top_issues, recommendations, created_at, status, page_title, meta_description")
        .in("lead_id", leadIds)
        .order("created_at", { ascending: false }),
      context.supabase
        .from("proposals")
        .select("id, lead_id, subject, body_md, body_html, status, scheduled_for, sent_at, is_follow_up, follow_up_step, created_at, quality_score")
        .in("lead_id", leadIds)
        .order("created_at", { ascending: false }),
    ]);

    const auditByLead = new Map<string, any>();
    for (const a of audits ?? []) {
      if (!auditByLead.has(a.lead_id)) auditByLead.set(a.lead_id, a);
    }
    const primaryPropByLead = new Map<string, any>();
    const nextFollowupByLead = new Map<string, any>();
    const lastSentByLead = new Map<string, any>();
    for (const p of proposals ?? []) {
      if (!p.is_follow_up && !primaryPropByLead.has(p.lead_id)) primaryPropByLead.set(p.lead_id, p);
      if (p.status === "sent" && !lastSentByLead.has(p.lead_id)) lastSentByLead.set(p.lead_id, p);
      if (
        p.is_follow_up &&
        (p.status === "scheduled" || p.status === "approved") &&
        !nextFollowupByLead.has(p.lead_id)
      ) {
        nextFollowupByLead.set(p.lead_id, p);
      }
    }

    return leads.map((l: any) => ({
      ...l,
      latest_audit: auditByLead.get(l.id) ?? null,
      latest_proposal: primaryPropByLead.get(l.id) ?? null,
      last_sent_proposal: lastSentByLead.get(l.id) ?? null,
      next_followup: nextFollowupByLead.get(l.id) ?? null,
    }));
  });

export const getLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: lead, error } = await context.supabase
      .from("leads")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!lead) throw new Error("Lead not found");

    const [{ data: audits }, { data: proposals }, { data: events }] = await Promise.all([
      context.supabase.from("audits").select("*").eq("lead_id", data.id).order("created_at", { ascending: false }),
      context.supabase.from("proposals").select("*").eq("lead_id", data.id).order("created_at", { ascending: false }),
      context.supabase.from("email_events").select("*").eq("lead_id", data.id).order("occurred_at", { ascending: false }).limit(50),
    ]);
    return { lead, audits: audits ?? [], proposals: proposals ?? [], events: events ?? [] };
  });

export const upsertLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => LeadInput.parse(d))
  .handler(async ({ data, context }) => {
    const payload = { ...data, owner_id: context.userId };
    const { data: row, error } = data.id
      ? await context.supabase.from("leads").update(payload).eq("id", data.id).select().single()
      : await context.supabase.from("leads").insert(payload).select().single();
    if (error) throw new Error(error.message);

    // Auto-audit + auto-draft proposal on NEW leads that have a website.
    let auditQueued = false;
    if (!data.id && row?.website) {
      await context.supabase
        .from("leads")
        .update({ audit_status: "pending" })
        .eq("id", row.id);
      auditQueued = true;
      const { autoAuditAndDraft } = await import("./automation.server");
      try {
        await autoAuditAndDraft(context.supabase, context.userId, row.id);
      } catch (e) {
        console.error("auto audit+draft failed for lead", row.id, e);
      }
    }
    return { ...row, audit_queued: auditQueued };
  });

export const deleteLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("leads").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const bulkDeleteLeads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { ids: string[] }) =>
    z.object({ ids: z.array(z.string().uuid()).min(1) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("leads").delete().in("id", data.ids);
    if (error) throw new Error(error.message);
    return { ok: true, count: data.ids.length };
  });

export const bulkImportLeads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      leads: z.array(LeadInput.omit({ id: true })).min(1).max(2000),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const rows = data.leads.map((l) => ({ ...l, owner_id: context.userId }));
    const { data: inserted, error } = await context.supabase.from("leads").insert(rows).select("id, website");
    if (error) throw new Error(error.message);

    // Mark every imported lead with a website as audit-pending up front so the
    // UI reflects queueing immediately and the daily cron can drain the rest.
    const withSite = (inserted ?? []).filter((r) => r.website);
    if (withSite.length) {
      await context.supabase
        .from("leads")
        .update({ audit_status: "pending" })
        .in("id", withSite.map((r) => r.id));
    }

    // Best-effort auto audit + draft for the first batch synchronously so the
    // user sees real progress; remaining leads stay pending for cron pickup.
    const { autoAuditAndDraft } = await import("./automation.server");
    const ids = withSite.map((r) => r.id).slice(0, 10);
    let processed = 0;
    for (const id of ids) {
      try {
        await autoAuditAndDraft(context.supabase, context.userId, id);
        processed += 1;
      } catch (e) {
        console.error("bulk audit failed for", id, e);
      }
    }
    return {
      count: inserted?.length ?? 0,
      autoProcessed: processed,
      auditsQueued: withSite.length,
    };
  });