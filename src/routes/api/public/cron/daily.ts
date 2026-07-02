import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/cron/daily")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = request.headers.get("apikey");
        const expected = process.env.SUPABASE_PUBLISHABLE_KEY;

        if (!expected || apiKey !== expected) {
          return new Response("unauthorized", { status: 401 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendEmailViaResend, buildEmailHtml, getCompanyFromAddress, getCompanyReplyTo } =
          await import("@/lib/email.server");

        const now = new Date();
        const hour = now.getUTCHours();
        const day = now.getUTCDay();

        const { data: due } = await supabaseAdmin
          .from("proposals")
          .select("*, leads:lead_id(*)")
          .in("status", ["approved", "scheduled"])
          .lte("scheduled_for", now.toISOString())
          .limit(200);

        const sent: any[] = [];
        const skipped: any[] = [];

        for (const p of due ?? []) {
          const lead: any = (p as any).leads;

          if (!lead || lead.status === "unsubscribed") {
            skipped.push({ id: p.id, why: "lead unsubscribed" });
            continue;
          }

          const { data: profile } = await supabaseAdmin
            .from("profiles")
            .select("*")
            .eq("id", p.owner_id)
            .maybeSingle();

          const { data: settings } = await supabaseAdmin
            .from("settings")
            .select("*")
            .eq("owner_id", p.owner_id)
            .maybeSingle();

          if (settings) {
            if (!settings.weekends_enabled && (day === 0 || day === 6)) {
              skipped.push({ id: p.id, why: "weekend" });
              continue;
            }

            if (hour < settings.send_window_start || hour >= settings.send_window_end) {
              skipped.push({ id: p.id, why: "outside window" });
              continue;
            }

            const since = new Date();
            since.setUTCHours(0, 0, 0, 0);

            const { count } = await supabaseAdmin
              .from("proposals")
              .select("id", { count: "exact", head: true })
              .eq("owner_id", p.owner_id)
              .eq("status", "sent")
              .gte("sent_at", since.toISOString());

            if ((count ?? 0) >= settings.daily_send_cap) {
              skipped.push({ id: p.id, why: "daily cap" });
              continue;
            }
          }

          const { data: unsub } = await supabaseAdmin
            .from("unsubscribes")
            .select("id")
            .eq("email", lead.email)
            .eq("owner_id", p.owner_id)
            .maybeSingle();

          if (unsub) {
            skipped.push({ id: p.id, why: "unsubscribed" });
            continue;
          }

          const origin = (
            process.env.SITE_URL ||
            process.env.VITE_SITE_URL ||
            "https://app.lovable.dev"
          ).replace(/\/$/, "");

          const unsubUrl = `${origin}/unsubscribe/${lead.unsubscribe_token}`;
          const from = getCompanyFromAddress(profile?.sender_name || profile?.full_name);
          const replyTo = getCompanyReplyTo(profile?.sender_email);
          const html = buildEmailHtml(
            p.body_html,
            unsubUrl,
            settings?.signature ?? profile?.signature,
          );

          try {
            const { id: resendId } = await sendEmailViaResend({
              from,
              to: lead.email,
              subject: p.subject,
              html,
              text: p.body_md,
              replyTo,
              headers: { "List-Unsubscribe": `<${unsubUrl}>` },
            });

            const t = new Date().toISOString();

            await supabaseAdmin
              .from("proposals")
              .update({ status: "sent", sent_at: t, resend_id: resendId })
              .eq("id", p.id);

            await supabaseAdmin
              .from("leads")
              .update({ status: "contacted", last_contacted_at: t })
              .eq("id", lead.id);

            await supabaseAdmin.from("email_events").insert({
              proposal_id: p.id,
              lead_id: lead.id,
              owner_id: p.owner_id,
              type: "sent",
              payload: { resend_id: resendId, via: "cron" } as any,
            });

            sent.push(p.id);
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);

            await supabaseAdmin
              .from("proposals")
              .update({ status: "failed", error: msg })
              .eq("id", p.id);

            await supabaseAdmin.from("email_events").insert({
              proposal_id: p.id,
              lead_id: lead.id,
              owner_id: p.owner_id,
              type: "failed",
              payload: { error: msg } as any,
            });
          }
        }

        return Response.json({
          ok: true,
          sent: sent.length,
          skipped: skipped.length,
          total: due?.length ?? 0,
        });
      },
    },
  },
});
