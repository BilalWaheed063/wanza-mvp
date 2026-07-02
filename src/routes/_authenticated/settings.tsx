import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getSettings, updateSettings, updateProfile } from "@/lib/settings.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — AI Outreach Pro" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const get = useServerFn(getSettings);
  const updS = useServerFn(updateSettings);
  const updP = useServerFn(updateProfile);
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["settings"], queryFn: () => get() });

  const [p, setP] = useState({
    full_name: "",
    company: "",
    sender_name: "",
    sender_email: "",
    signature: "",
  });
  const [s, setS] = useState({
    daily_send_cap: 50,
    send_window_start: 9,
    send_window_end: 17,
    weekends_enabled: false,
  });

  useEffect(() => {
    if (data?.profile)
      setP({
        full_name: data.profile.full_name ?? "",
        company: data.profile.company ?? "",
        sender_name: data.profile.sender_name ?? "",
        sender_email: data.profile.sender_email ?? "",
        signature: data.profile.signature ?? "",
      });
    if (data?.settings)
      setS({
        daily_send_cap: data.settings.daily_send_cap,
        send_window_start: data.settings.send_window_start,
        send_window_end: data.settings.send_window_end,
        weekends_enabled: data.settings.weekends_enabled,
      });
  }, [data]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updP({ data: p });
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: ["settings"] });
    } catch (err: any) {
      toast.error(err.message);
    }
  }
  async function saveSending(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updS({ data: s });
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["settings"] });
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure sender profile, daily sending limits, and connected integrations."
      />
      <div className="page-shell grid max-w-6xl gap-6 md:grid-cols-2">
        <Card className="p-5 shadow-premium-md">
          <h2 className="font-display text-xl font-semibold mb-4">Sender profile</h2>
          <form onSubmit={saveProfile} className="space-y-3">
            <div>
              <Label>Full name</Label>
              <Input
                value={p.full_name}
                onChange={(e) => setP({ ...p, full_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Company</Label>
              <Input value={p.company} onChange={(e) => setP({ ...p, company: e.target.value })} />
            </div>
            <div>
              <Label>Sender name (shown in email From)</Label>
              <Input
                value={p.sender_name}
                onChange={(e) => setP({ ...p, sender_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Reply-to email / Sender mailbox</Label>
              <Input
                type="email"
                value={p.sender_email}
                onChange={(e) => setP({ ...p, sender_email: e.target.value })}
              />
            </div>
            <div>
              <Label>Email signature</Label>
              <Textarea
                value={p.signature}
                onChange={(e) => setP({ ...p, signature: e.target.value })}
              />
            </div>
            <Button type="submit">Save profile</Button>
          </form>
        </Card>
        <Card className="p-5 shadow-premium-md">
          <h2 className="font-display text-xl font-semibold mb-4">Sending</h2>
          <form onSubmit={saveSending} className="space-y-3">
            <div>
              <Label>Daily send cap</Label>
              <Input
                type="number"
                min={1}
                max={2000}
                value={s.daily_send_cap}
                onChange={(e) => setS({ ...s, daily_send_cap: Number(e.target.value) })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Window start (hour)</Label>
                <Input
                  type="number"
                  min={0}
                  max={23}
                  value={s.send_window_start}
                  onChange={(e) => setS({ ...s, send_window_start: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label>Window end (hour)</Label>
                <Input
                  type="number"
                  min={1}
                  max={24}
                  value={s.send_window_end}
                  onChange={(e) => setS({ ...s, send_window_end: Number(e.target.value) })}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.weekends_enabled}
                onChange={(e) => setS({ ...s, weekends_enabled: e.target.checked })}
              />{" "}
              Send on weekends
            </label>
            <Button type="submit">Save sending rules</Button>
          </form>
        </Card>
        <Card className="p-5 md:col-span-2 shadow-premium-md">
          <h2 className="font-display text-xl font-semibold mb-4">Integrations</h2>
          <Row
            label="AI proposal generation"
            status="active"
            detail="Powered by Lovable AI (Gemini)."
          />
          <Row
            label="Email sending (Resend)"
            status="active"
            detail="Sending through Resend using your verified domain. Set RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, and RESEND_REPLY_TO in environment variables."
          />
          <Row
            label="Google PageSpeed"
            status={hasPS()}
            detail="Set GOOGLE_PAGESPEED_API_KEY in project secrets to enable mobile speed audits. Heuristic audit runs without it."
          />
        </Card>
      </div>
    </>
  );
}

function hasPS() {
  return "active";
}

function Row({ label, status, detail }: { label: string; status: string; detail: string }) {
  return (
    <div className="py-4 flex items-start justify-between gap-4 border-t border-border first:border-t-0 first:pt-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{detail}</div>
      </div>
      <span className="text-xs font-mono uppercase px-2.5 py-1 rounded-full bg-primary-soft text-primary">
        {status}
      </span>
    </div>
  );
}
