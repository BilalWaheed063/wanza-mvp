import { o as __toESM } from "../_runtime.mjs";
import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, i as numberType, n as booleanType, o as stringType } from "../_libs/zod.mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as PageHeader } from "./app-shell-D_W_A8rJ.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DpD-hFos.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Textarea } from "./textarea-TN9TdVg2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-C0c5liPe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("0a74c0f00a9e9c93d5f16d79257293fba64cd75c0790e5cd818a5622acb18d30"));
var updateSettings = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	daily_send_cap: numberType().int().min(1).max(2e3).optional(),
	send_window_start: numberType().int().min(0).max(23).optional(),
	send_window_end: numberType().int().min(1).max(24).optional(),
	weekends_enabled: booleanType().optional(),
	signature: stringType().max(2e3).optional().nullable(),
	brand_color: stringType().max(20).optional().nullable()
}).parse(d)).handler(createSsrRpc("5299b58dad49224fef0972ebffc592e6fe00c6eb06289d764243d0c217936e8e"));
var updateProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	full_name: stringType().trim().max(120).optional().nullable(),
	company: stringType().trim().max(160).optional().nullable(),
	sender_name: stringType().trim().max(120).optional().nullable(),
	sender_email: stringType().trim().email().max(255).optional().nullable(),
	signature: stringType().max(2e3).optional().nullable()
}).parse(d)).handler(createSsrRpc("c14bb099578dfe3967b4a82ad6946961511cfbb2e5ca307160fb2c9dfdb697c1"));
function SettingsPage() {
	const get = useServerFn(getSettings);
	const updS = useServerFn(updateSettings);
	const updP = useServerFn(updateProfile);
	const qc = useQueryClient();
	const { data } = useQuery({
		queryKey: ["settings"],
		queryFn: () => get()
	});
	const [p, setP] = (0, import_react.useState)({
		full_name: "",
		company: "",
		sender_name: "",
		sender_email: "",
		signature: ""
	});
	const [s, setS] = (0, import_react.useState)({
		daily_send_cap: 50,
		send_window_start: 9,
		send_window_end: 17,
		weekends_enabled: false
	});
	(0, import_react.useEffect)(() => {
		if (data?.profile) setP({
			full_name: data.profile.full_name ?? "",
			company: data.profile.company ?? "",
			sender_name: data.profile.sender_name ?? "",
			sender_email: data.profile.sender_email ?? "",
			signature: data.profile.signature ?? ""
		});
		if (data?.settings) setS({
			daily_send_cap: data.settings.daily_send_cap,
			send_window_start: data.settings.send_window_start,
			send_window_end: data.settings.send_window_end,
			weekends_enabled: data.settings.weekends_enabled
		});
	}, [data]);
	async function saveProfile(e) {
		e.preventDefault();
		try {
			await updP({ data: p });
			toast.success("Profile saved");
			qc.invalidateQueries({ queryKey: ["settings"] });
		} catch (err) {
			toast.error(err.message);
		}
	}
	async function saveSending(e) {
		e.preventDefault();
		try {
			await updS({ data: s });
			toast.success("Saved");
			qc.invalidateQueries({ queryKey: ["settings"] });
		} catch (err) {
			toast.error(err.message);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Settings",
		description: "Configure sender profile, daily sending limits, and connected integrations."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "page-shell grid max-w-6xl gap-6 md:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5 shadow-premium-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-semibold mb-4",
					children: "Sender profile"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: saveProfile,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Full name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: p.full_name,
							onChange: (e) => setP({
								...p,
								full_name: e.target.value
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Company" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: p.company,
							onChange: (e) => setP({
								...p,
								company: e.target.value
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Sender name (shown in email From)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: p.sender_name,
							onChange: (e) => setP({
								...p,
								sender_name: e.target.value
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Reply-to email / Sender mailbox" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "email",
							value: p.sender_email,
							onChange: (e) => setP({
								...p,
								sender_email: e.target.value
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email signature" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: p.signature,
							onChange: (e) => setP({
								...p,
								signature: e.target.value
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Save profile"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5 shadow-premium-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-semibold mb-4",
					children: "Sending"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: saveSending,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Daily send cap" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: 1,
							max: 2e3,
							value: s.daily_send_cap,
							onChange: (e) => setS({
								...s,
								daily_send_cap: Number(e.target.value)
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Window start (hour)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								min: 0,
								max: 23,
								value: s.send_window_start,
								onChange: (e) => setS({
									...s,
									send_window_start: Number(e.target.value)
								})
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Window end (hour)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								min: 1,
								max: 24,
								value: s.send_window_end,
								onChange: (e) => setS({
									...s,
									send_window_end: Number(e.target.value)
								})
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: s.weekends_enabled,
									onChange: (e) => setS({
										...s,
										weekends_enabled: e.target.checked
									})
								}),
								" ",
								"Send on weekends"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Save sending rules"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5 md:col-span-2 shadow-premium-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-semibold mb-4",
						children: "Integrations"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "AI proposal generation",
						status: "active",
						detail: "Powered by Lovable AI (Gemini)."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Email sending (Resend)",
						status: "active",
						detail: "Sending through Resend using your verified domain. Set RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_FROM_NAME, and RESEND_REPLY_TO in environment variables."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Google PageSpeed",
						status: hasPS(),
						detail: "Set GOOGLE_PAGESPEED_API_KEY in project secrets to enable mobile speed audits. Heuristic audit runs without it."
					})
				]
			})
		]
	})] });
}
function hasPS() {
	return "active";
}
function Row({ label, status, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "py-4 flex items-start justify-between gap-4 border-t border-border first:border-t-0 first:pt-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-sm font-medium",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-muted-foreground mt-0.5",
			children: detail
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-mono uppercase px-2.5 py-1 rounded-full bg-primary-soft text-primary",
			children: status
		})]
	});
}
//#endregion
export { SettingsPage as component };
