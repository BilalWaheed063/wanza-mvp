import { createFileRoute, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicReport } from "@/lib/audits.functions";
import { AuditReport } from "@/components/audit/AuditReport";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/public-report/$slug")({
  head: () => ({
    meta: [
      { title: "Website audit report" },
      { name: "description", content: "Free PageSpeed-based website audit report." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PublicReport,
});

function PublicReport() {
  const { slug } = useParams({ from: "/public-report/$slug" });
  const get = useServerFn(getPublicReport);
  const { data, isLoading, error } = useQuery({
    queryKey: ["public-report", slug],
    queryFn: () => get({ data: { slug } }),
    retry: false,
  });

  if (isLoading)
    return <div className="p-12 text-center text-muted-foreground">Loading report…</div>;
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="p-10 text-center max-w-md">
          <div className="text-lg font-semibold mb-1">Report not found</div>
          <p className="text-sm text-muted-foreground">
            This audit link is invalid, expired, or has been made private.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-8 py-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Website audit report
            </div>
            <div className="text-lg font-semibold truncate">
              {data.page_title || data.website_url}
            </div>
          </div>
          {data.pagespeed_verify_url && (
            <Button asChild variant="outline" size="sm">
              <a href={data.pagespeed_verify_url} target="_blank" rel="noreferrer">
                Verify on Google PageSpeed
              </a>
            </Button>
          )}
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-8 py-8">
        <AuditReport audit={data as any} isPublicView />
        <Card className="p-6 mt-8 text-center bg-primary-soft border-primary/20">
          <div className="text-lg font-semibold">Need help improving this website?</div>
          <p className="text-sm text-muted-foreground mt-1 max-w-xl mx-auto">
            We help teams fix performance, accessibility, and SEO issues like the ones above —
            usually within a single sprint.
          </p>
        </Card>
      </main>
      <footer className="text-center text-xs text-muted-foreground py-6 border-t border-border">
        Audit generated via Google PageSpeed Insights.
      </footer>
    </div>
  );
}
