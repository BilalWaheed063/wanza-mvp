import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const supa = context.supabase;
    const [leads, audits, proposalsSent, proposalsDraft, events, unsubs, recentLeads, recentEvents] = await Promise.all([
      supa.from("leads").select("id", { count: "exact", head: true }),
      supa.from("audits").select("id", { count: "exact", head: true }),
      supa.from("proposals").select("id", { count: "exact", head: true }).eq("status", "sent"),
      supa.from("proposals").select("id", { count: "exact", head: true }).eq("status", "draft"),
      supa.from("email_events").select("id", { count: "exact", head: true }).eq("type", "replied"),
      supa.from("unsubscribes").select("id", { count: "exact", head: true }),
      supa.from("leads").select("id,name,email,company,website,status,score,created_at").order("created_at", { ascending: false }).limit(8),
      supa.from("email_events").select("id,type,occurred_at,lead_id").order("occurred_at", { ascending: false }).limit(10),
    ]);
    return {
      counts: {
        leads: leads.count ?? 0,
        audits: audits.count ?? 0,
        sent: proposalsSent.count ?? 0,
        drafts: proposalsDraft.count ?? 0,
        replies: events.count ?? 0,
        unsubs: unsubs.count ?? 0,
      },
      recentLeads: recentLeads.data ?? [],
      recentEvents: recentEvents.data ?? [],
    };
  });