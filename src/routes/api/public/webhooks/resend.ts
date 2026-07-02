import { createFileRoute } from "@tanstack/react-router";

const TYPE_MAP: Record<string, string> = {
  "email.delivered": "delivered",
  "email.bounced": "bounced",
  "email.opened": "opened",
  "email.clicked": "clicked",
  "email.complained": "bounced",
};

export const Route = createFileRoute("/api/public/webhooks/resend")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json().catch(() => null) as any;
        if (!body || !body.type) return new Response("bad request", { status: 400 });
        const type = TYPE_MAP[body.type];
        if (!type) return new Response("ignored");

        const resendId = body.data?.email_id;
        if (!resendId) return new Response("no id");

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: p } = await supabaseAdmin
          .from("proposals").select("id,lead_id,owner_id").eq("resend_id", resendId).maybeSingle();
        if (!p) return new Response("no match");

        await supabaseAdmin.from("email_events").insert({
          proposal_id: p.id, lead_id: p.lead_id, owner_id: p.owner_id,
          type: type as any, payload: body as any,
        });
        return Response.json({ ok: true });
      },
    },
  },
});