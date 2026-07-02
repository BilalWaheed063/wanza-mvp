import { o as __toESM } from "../_runtime.mjs";
import { _ as useNavigate, g as Link, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-CoQXQe4a.mjs";
import { S as ArrowLeft, T as CircleCheck, w as Sparkles } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-lAAdV4Oo.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CdCei0Qj.mjs";
import { t as Input } from "./input-DpD-hFos.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-P0MbQCFs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		redirect_uri: opts?.redirect_uri,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
function AuthPage() {
	const navigate = useNavigate();
	const router = useRouter();
	const [email, setEmail] = (0, import_react.useState)("hello@midas.online");
	const [password, setPassword] = (0, import_react.useState)("VuAFUbmYrCOpkxG6");
	const [name, setName] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		supabase.auth.getSession().then(({ data }) => {
			if (data.session) navigate({ to: "/dashboard" });
		});
	}, [navigate]);
	async function signIn(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.signInWithPassword({
			email,
			password
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		router.invalidate();
		navigate({ to: "/dashboard" });
	}
	async function signUp(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				emailRedirectTo: window.location.origin,
				data: { full_name: name }
			}
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		toast.success("Account created. Check your inbox to confirm if email confirmation is on.");
		router.invalidate();
		navigate({ to: "/dashboard" });
	}
	async function google() {
		const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
		if (result.error) return toast.error(String(result.error));
		if (result.redirected) return;
		router.invalidate();
		navigate({ to: "/dashboard" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen app-canvas flex items-center justify-center px-4 py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card/80 shadow-premium-lg backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative hidden overflow-hidden border-r border-border bg-primary-soft/60 p-10 lg:block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 soft-grid opacity-40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex h-full flex-col justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: " ",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: " absolute -top-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								className: "mt-12 flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back to website"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-7 max-w-md font-display text-5xl font-semibold leading-[1] tracking-tight",
								children: "Premium outreach workspace for audit-led sales."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-md text-sm leading-7 text-muted-foreground",
								children: "Create audit reports, generate stronger proposals, and manage every follow-up from one clean light-mode dashboard."
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3",
						children: [
							"PageSpeed-style audit reports",
							"AI proposal drafting",
							"Bulk email follow-up workflow"
						].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 rounded-2xl border border-border bg-card/75 p-3 text-sm shadow-premium-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success" }),
								" ",
								item
							]
						}, item))
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "p-6 sm:p-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground lg:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "border-transparent bg-transparent shadow-none backdrop-blur-none shadow-premium-none p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "px-0 pt-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow lg:hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Welcome back" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Sign in or create your account to start auditing leads." })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "px-0 pb-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								className: "w-full mb-5",
								onClick: google,
								disabled: busy,
								children: "Continue with Google"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative my-5 text-center text-xs text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative z-10 bg-card/80 px-3",
									children: "or continue with email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute left-0 top-1/2 h-px w-full bg-border" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
								defaultValue: "in",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
										className: "grid grid-cols-2 w-full",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
											value: "in",
											children: "Sign in"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
											value: "up",
											children: "Sign up"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
										value: "in",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											onSubmit: signIn,
											className: "space-y-4 mt-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "email",
													required: true,
													value: email,
													onChange: (e) => setEmail(e.target.value)
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "password",
													required: true,
													value: password,
													onChange: (e) => setPassword(e.target.value)
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													className: "w-full",
													type: "submit",
													disabled: busy,
													children: busy ? "Signing in…" : "Sign in"
												})
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
										value: "up",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											onSubmit: signUp,
											className: "space-y-4 mt-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Full name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: name,
													onChange: (e) => setName(e.target.value)
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "email",
													required: true,
													value: email,
													onChange: (e) => setEmail(e.target.value)
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "password",
													required: true,
													minLength: 6,
													value: password,
													onChange: (e) => setPassword(e.target.value)
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													className: "w-full",
													type: "submit",
													disabled: busy,
													children: busy ? "Creating…" : "Create account"
												})
											]
										})
									})
								]
							})
						]
					})]
				})]
			})]
		})
	});
}
//#endregion
export { AuthPage as component };
