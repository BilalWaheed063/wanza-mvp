import { createFileRoute } from "@tanstack/react-router";

/**
 * Drains up to N leads stuck in audit_status = 'pending' by running their
 * audit. Called by pg_cron every few minutes (or manually for testing).
 * Safe to invoke repeatedly — re-uses recent audits via ensureRecentAuditForLead.
 */
export const Route = createFileRoute("/api/public/cron/process-pending-audits")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = request.headers.get("apikey");
        const expected = process.env.SUPABASE_PUBLISHABLE_KEY;
        if (!expected || apiKey !== expected) {
          return new Response("unauthorized", { status: 401 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { ensureRecentAuditForLead } = await import("@/lib/audits.functions");

        const { data: pending } = await supabaseAdmin
          .from("leads")
          .select("id, owner_id, website")
          .eq("audit_status", "pending")
          .not("website", "is", null)
          .limit(10);

        const processed: string[] = [];
        for (const lead of pending ?? []) {
          try {
            await ensureRecentAuditForLead(supabaseAdmin as any, lead.owner_id, lead.id, "cron");
            processed.push(lead.id);
          } catch (e) {
            console.error("pending audit failed", lead.id, e);
          }
        }
        return Response.json({ ok: true, processed: processed.length, queued: (pending ?? []).length });
      },
    },
  },
});