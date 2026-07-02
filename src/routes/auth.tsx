import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — AI Outreach Pro" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("hello@midas.online");
  const [password, setPassword] = useState("VuAFUbmYrCOpkxG6");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return toast.error(error.message);
    router.invalidate();
    navigate({ to: "/dashboard" });
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name } },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account created. Check your inbox to confirm if email confirmation is on.");
    router.invalidate();
    navigate({ to: "/dashboard" });
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) return toast.error(String(result.error));
    if (result.redirected) return;
    router.invalidate();
    navigate({ to: "/dashboard" });
  }

  return (
    <main className="min-h-screen app-canvas flex items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card/80 shadow-premium-lg backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden border-r border-border bg-primary-soft/60 p-10 lg:block">
          <div className="absolute inset-0 soft-grid opacity-40" />
          <div className="relative flex h-full flex-col justify-between">
            <div className=" ">
              <div className=" absolute -top-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow">
                <Sparkles className="h-5 w-5" />
              </div>
              <Link
                to="/"
                className="mt-12 flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back to website
              </Link>

              <h1 className="mt-7 max-w-md font-display text-5xl font-semibold leading-[1] tracking-tight">
                Premium outreach workspace for audit-led sales.
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
                Create audit reports, generate stronger proposals, and manage every follow-up from
                one clean light-mode dashboard.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                "PageSpeed-style audit reports",
                "AI proposal drafting",
                "Bulk email follow-up workflow",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card/75 p-3 text-sm shadow-premium-sm"
                >
                  <CheckCircle2 className="h-4 w-4 text-success" /> {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-10">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <Card className="border-transparent bg-transparent shadow-none backdrop-blur-none shadow-premium-none p-3">
            <CardHeader className="px-0 pt-0">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow lg:hidden">
                <Sparkles className="h-5 w-5" />
              </div>
              <CardTitle>Welcome back</CardTitle>
              <CardDescription>
                Sign in or create your account to start auditing leads.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Button variant="outline" className="w-full mb-5" onClick={google} disabled={busy}>
                Continue with Google
              </Button>
              <div className="relative my-5 text-center text-xs text-muted-foreground">
                <span className="relative z-10 bg-card/80 px-3">or continue with email</span>
                <span className="absolute left-0 top-1/2 h-px w-full bg-border" />
              </div>
              <Tabs defaultValue="in">
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="in">Sign in</TabsTrigger>
                  <TabsTrigger value="up">Sign up</TabsTrigger>
                </TabsList>
                <TabsContent value="in">
                  <form onSubmit={signIn} className="space-y-4 mt-4">
                    <div>
                      <Label>Email</Label>
                      <Input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Password</Label>
                      <Input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" type="submit" disabled={busy}>
                      {busy ? "Signing in…" : "Sign in"}
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="up">
                  <form onSubmit={signUp} className="space-y-4 mt-4">
                    <div>
                      <Label>Full name</Label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Password</Label>
                      <Input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" type="submit" disabled={busy}>
                      {busy ? "Creating…" : "Create account"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
