import { o as __toESM } from "../_runtime.mjs";
import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, n as booleanType, o as stringType } from "../_libs/zod.mjs";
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
//#region node_modules/.nitro/vite/services/ssr/assets/templates-Cl9wcCko.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TInput = objectType({
	id: stringType().uuid().optional(),
	name: stringType().trim().min(1).max(120),
	subject: stringType().trim().min(1).max(200),
	body_md: stringType().trim().min(1).max(2e4),
	is_default: booleanType().optional()
});
var listTemplates = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("ea3b2e03510df15b26e1cf3326151895dab5993659fe85eafee4ccc35ca24618"));
var upsertTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => TInput.parse(d)).handler(createSsrRpc("728cc185ac25a77c01a0a81dabd12318868d0df2adfa268393b46093b26a4270"));
var deleteTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("9dbcd5e51b76ef2cd47258b171eadbb293a0ed7d927a66ae4fa172b2487460cd"));
function TemplatesPage() {
	const list = useServerFn(listTemplates);
	const save = useServerFn(upsertTemplate);
	const del = useServerFn(deleteTemplate);
	const qc = useQueryClient();
	const { data } = useQuery({
		queryKey: ["templates"],
		queryFn: () => list()
	});
	const [edit, setEdit] = (0, import_react.useState)(null);
	async function submit(e) {
		e.preventDefault();
		try {
			await save({ data: edit });
			toast.success("Saved");
			setEdit(null);
			qc.invalidateQueries({ queryKey: ["templates"] });
		} catch (err) {
			toast.error(err.message);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Templates",
		description: "Use {{first_name}}, {{company}}, {{website}}, {{issues}}, {{sender_name}}",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "sm",
			onClick: () => setEdit({
				name: "",
				subject: "",
				body_md: ""
			}),
			children: "+ New template"
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "page-shell space-y-5",
		children: [edit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "p-5 shadow-premium-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						required: true,
						value: edit.name,
						onChange: (e) => setEdit({
							...edit,
							name: e.target.value
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Subject" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						required: true,
						value: edit.subject,
						onChange: (e) => setEdit({
							...edit,
							subject: e.target.value
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Body (markdown)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						required: true,
						className: "min-h-[200px] font-mono text-sm",
						value: edit.body_md,
						onChange: (e) => setEdit({
							...edit,
							body_md: e.target.value
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: !!edit.is_default,
								onChange: (e) => setEdit({
									...edit,
									is_default: e.target.checked
								})
							}),
							" ",
							"Default"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Save"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							onClick: () => setEdit(null),
							children: "Cancel"
						})]
					})
				]
			})
		}), (data ?? []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "p-5 shadow-premium-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "font-medium",
					children: [
						t.name,
						" ",
						t.is_default && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-mono text-primary ml-2",
							children: "DEFAULT"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm text-muted-foreground",
					children: t.subject
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setEdit(t),
						children: "Edit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "destructive",
						onClick: async () => {
							if (!confirm("Delete this template?")) return;
							await del({ data: { id: t.id } });
							qc.invalidateQueries({ queryKey: ["templates"] });
						},
						children: "Delete"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "mt-4 rounded-2xl border border-border bg-muted/25 p-4 text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed",
				children: t.body_md
			})]
		}, t.id))]
	})] });
}
//#endregion
export { TemplatesPage as component };
