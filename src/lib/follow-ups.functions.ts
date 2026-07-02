import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { marked } from "marked";

type AuditFinding = { severity?: string; title?: string; detail?: string; category?: string };

function pickQuickWin(audit: any): { title: string; detail?: string } | null {
  if (!audit) return null;
  const buckets: AuditFinding[][] = [
    audit.top_priority_issues,
    audit.conversion_findings,
    audit.seo_findings,
    audit.design_findings,
    audit.technical_findings,
    audit.top_issues,
    audit.issues,
  ].filter(Array.isArray) as AuditFinding[][];
  for (const b of buckets) {
    const high = b.find((i) => i?.severity === "high");
    if (high?.title) return { title: high.title, detail: high.detail };
  }
  for (const b of buckets) {
    const any = b.find((i) => i?.title);
    if (any?.title) return { title: any.title, detail: any.detail };
  }
  return null;
}

function buildFollowUpContent(parent: any, audit: any, lead: any, step: 1 | 2 | 3, senderName: string) {
  const firstName = (lead?.name ?? "").split(" ")[0] || "there";
  const company = lead?.company || lead?.name || lead?.website || "your site";
  const quickWin = pickQuickWin(audit);

  if (step === 1) {
    const win = quickWin?.title ? `One quick win that stood out: ${quickWin.title.toLowerCase()}.` : "Happy to share one quick win that could move the needle fastest.";
    const subject = `Re: ${parent.subject}`;
    const body =
`Hi ${firstName},

Just floating this back to the top of your inbox in case it got buried.

${win}

Would it be useful if I sent over a short improvement plan you could share with whoever owns ${company}'s website?

Best,
${senderName}`;
    return { subject, body };
  }

  if (step === 2) {
    const subject = `Quick question on ${company}'s website`;
    const body =
`Hi ${firstName},

I'll keep this short — the reason I keep circling back is that a few of the items I flagged earlier (speed on mobile, weak hero, and conversion clarity) tend to be the difference between a site that converts visitors and one that doesn't.

Is improving the website something on your radar in the next month or two?

If it's not the right time, no problem — happy to reconnect later.

Best,
${senderName}`;
    return { subject, body };
  }

  // step 3
  const subject = `Closing the loop — ${company}`;
  const body =
`Hi ${firstName},

I won't keep nudging — just wanted to close the loop politely.

If website improvements come up later this year, feel free to reply to this thread and I'll pick it up from there.

Wishing you a great quarter.

${senderName}`;
  return { subject, body };
}

export const scheduleFollowUps = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { proposalId: string }) => z.object({ proposalId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: parent } = await context.supabase.from("proposals").select("*").eq("id", data.proposalId).maybeSingle();
    if (!parent) throw new Error("Proposal not found");
    const { data: lead } = await context.supabase.from("leads").select("*").eq("id", parent.lead_id).maybeSingle();
    const { data: audit } = parent.audit_id
      ? await context.supabase.from("audits").select("*").eq("id", parent.audit_id).maybeSingle()
      : { data: null };
    const { data: profile } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
    const senderName = profile?.sender_name || profile?.full_name || "the team";

    const { data: settings } = await context.supabase.from("settings").select("*").eq("owner_id", context.userId).maybeSingle();
    const days = (settings?.follow_up_days as number[] | null) ?? [3, 7, 14];
    const steps: Array<1 | 2 | 3> = [1, 2, 3];
    const rows = await Promise.all(
      days.slice(0, 3).map(async (d, i) => {
        const when = new Date();
        when.setDate(when.getDate() + d);
        const step = steps[i] ?? ((i + 1) as 1 | 2 | 3);
        const { subject, body } = buildFollowUpContent(parent, audit, lead, step, senderName);
        const html = await marked.parse(body);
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
          status: "scheduled" as const,
          scheduled_for: when.toISOString(),
          audit_id: parent.audit_id,
        };
      }),
    );
    const { error } = await context.supabase.from("proposals").insert(rows);
    if (error) throw new Error(error.message);
    return { count: rows.length };
  });