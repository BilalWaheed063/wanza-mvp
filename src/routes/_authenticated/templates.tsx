import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { listTemplates, upsertTemplate, deleteTemplate } from "@/lib/templates.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/templates")({
  head: () => ({ meta: [{ title: "Templates — AI Outreach Pro" }] }),
  component: TemplatesPage,
});

function TemplatesPage() {
  const list = useServerFn(listTemplates);
  const save = useServerFn(upsertTemplate);
  const del = useServerFn(deleteTemplate);
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["templates"], queryFn: () => list() });
  const [edit, setEdit] = useState<any>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await save({ data: edit });
      toast.success("Saved");
      setEdit(null);
      qc.invalidateQueries({ queryKey: ["templates"] });
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Templates"
        description="Use {{first_name}}, {{company}}, {{website}}, {{issues}}, {{sender_name}}"
        actions={
          <Button size="sm" onClick={() => setEdit({ name: "", subject: "", body_md: "" })}>
            + New template
          </Button>
        }
      />
      <div className="page-shell space-y-5">
        {edit && (
          <Card className="p-5 shadow-premium-md">
            <form onSubmit={submit} className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input
                  required
                  value={edit.name}
                  onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                />
              </div>
              <div>
                <Label>Subject</Label>
                <Input
                  required
                  value={edit.subject}
                  onChange={(e) => setEdit({ ...edit, subject: e.target.value })}
                />
              </div>
              <div>
                <Label>Body (markdown)</Label>
                <Textarea
                  required
                  className="min-h-[200px] font-mono text-sm"
                  value={edit.body_md}
                  onChange={(e) => setEdit({ ...edit, body_md: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!edit.is_default}
                  onChange={(e) => setEdit({ ...edit, is_default: e.target.checked })}
                />{" "}
                Default
              </label>
              <div className="flex gap-2">
                <Button type="submit">Save</Button>
                <Button type="button" variant="ghost" onClick={() => setEdit(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}
        {(data ?? []).map((t: any) => (
          <Card key={t.id} className="p-5 shadow-premium-md">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">
                  {t.name}{" "}
                  {t.is_default && (
                    <span className="text-xs font-mono text-primary ml-2">DEFAULT</span>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">{t.subject}</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEdit(t)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={async () => {
                    if (!confirm("Delete this template?")) return;
                    await del({ data: { id: t.id } });
                    qc.invalidateQueries({ queryKey: ["templates"] });
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
            <pre className="mt-4 rounded-2xl border border-border bg-muted/25 p-4 text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">
              {t.body_md}
            </pre>
          </Card>
        ))}
      </div>
    </>
  );
}
