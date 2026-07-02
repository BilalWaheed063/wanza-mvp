import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/unsubscribe/$token")({
  head: () => ({ meta: [{ title: "Unsubscribed" }] }),
  component: UnsubPage,
});

function UnsubPage() {
  const { token } = useParams({ from: "/unsubscribe/$token" });
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    fetch(`/api/public/unsubscribe/${token}`, { method: "POST" })
      .then((r) => setState(r.ok ? "ok" : "error"))
      .catch(() => setState("error"));
  }, [token]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
      <div className="text-center max-w-md">
        {state === "loading" && <p>Processing…</p>}
        {state === "ok" && (
          <>
            <h1 className="text-2xl font-semibold">You're unsubscribed</h1>
            <p className="mt-2 text-muted-foreground">You won't receive any more emails from this sender.</p>
          </>
        )}
        {state === "error" && (
          <>
            <h1 className="text-2xl font-semibold">Could not unsubscribe</h1>
            <p className="mt-2 text-muted-foreground">The link is invalid or already expired.</p>
          </>
        )}
      </div>
    </main>
  );
}