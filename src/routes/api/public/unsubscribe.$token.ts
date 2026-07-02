import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/unsubscribe/$token")({
  server: {
    handlers: {
      POST: async ({ params }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: lead } = await supabaseAdmin
          .from("leads").select("id,email,owner_id").eq("unsubscribe_token", params.token).maybeSingle();
        if (!lead) return new Response("not found", { status: 404 });
        await supabaseAdmin.from("unsubscribes").upsert(
          { email: lead.email, lead_id: lead.id, owner_id: lead.owner_id, reason: "one-click" },
          { onConflict: "owner_id,email" },
        );
        await supabaseAdmin.from("leads").update({ status: "unsubscribed" }).eq("id", lead.id);
        await supabaseAdmin.from("email_events").insert({
          lead_id: lead.id, owner_id: lead.owner_id, type: "unsubscribed",
          payload: { token: params.token } as any,
        });
        return new Response("ok");
      },
      GET: async ({ params }) => {
        // Allow GET as well (mail clients sometimes pre-fetch)
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: lead } = await supabaseAdmin
          .from("leads").select("id,email,owner_id").eq("unsubscribe_token", params.token).maybeSingle();
        if (!lead) return new Response("not found", { status: 404 });
        await supabaseAdmin.from("unsubscribes").upsert(
          { email: lead.email, lead_id: lead.id, owner_id: lead.owner_id, reason: "one-click" },
          { onConflict: "owner_id,email" },
        );
        await supabaseAdmin.from("leads").update({ status: "unsubscribed" }).eq("id", lead.id);
        return new Response("Unsubscribed.");
      },
    },
  },
});