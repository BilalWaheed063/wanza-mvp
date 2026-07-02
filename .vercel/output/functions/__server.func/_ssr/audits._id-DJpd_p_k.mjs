import { o as __toESM } from "../_runtime.mjs";
import { g as Link, v as useParams } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as getAudit, t as analyzeWebsite } from "./audits.functions-DmFge4i8.mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as PageHeader } from "./app-shell-D_W_A8rJ.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
import { t as AuditReport } from "./AuditReport-D_IUmOI2.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as generateProposal } from "./proposals.functions-BmgUXKfH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audits._id-DJpd_p_k.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AuditDetail() {
	const { id } = useParams({ from: "/_authenticated/audits/$id" });
	const get = useServerFn(getAudit);
	const reRun = useServerFn(analyzeWebsite);
	const genProp = useServerFn(generateProposal);
	const qc = useQueryClient();
	const { data, isLoading } = useQuery({
		queryKey: ["audit", id],
		queryFn: () => get({ data: { id } })
	});
	const [busy, setBusy] = (0, import_react.useState)(null);
	if (isLoading || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 text-muted-foreground",
		children: "Loading…"
	});
	const { audit, lead } = data;
	const publicUrl = audit.public_report_slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/public-report/${audit.public_report_slug}` : void 0;
	async function rerun() {
		setBusy("rerun");
		try {
			await reRun({ data: { leadId: audit.lead_id } });
			toast.success("Audit re-run");
			qc.invalidateQueries({ queryKey: ["audit", id] });
			qc.invalidateQueries({ queryKey: ["audits"] });
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(null);
		}
	}
	async function addToProposal() {
		setBusy("prop");
		try {
			await genProp({ data: { leadId: audit.lead_id } });
			toast.success("Proposal drafted from this audit");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: lead?.company || lead?.name || audit.website_url || "Audit",
		description: lead?.email,
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2 flex-wrap",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/audits",
					children: "← All audits"
				})
			}), lead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/leads/$id",
					params: { id: lead.id },
					children: "View lead"
				})
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "page-shell",
		children: audit.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "p-8 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-destructive font-medium mb-2",
					children: "Audit failed"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm text-muted-foreground mb-4",
					children: audit.error_message
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: rerun,
					disabled: busy === "rerun",
					children: busy === "rerun" ? "Retrying…" : "Retry audit"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditReport, {
			audit,
			publicReportUrl: publicUrl,
			rightActions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: rerun,
					disabled: busy === "rerun",
					children: busy === "rerun" ? "Re-running…" : "Re-run audit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "secondary",
					onClick: addToProposal,
					disabled: busy === "prop",
					children: busy === "prop" ? "Drafting…" : "Add to proposal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					disabled: true,
					title: "Coming soon",
					children: "Download PDF"
				})
			] })
		})
	})] });
}
//#endregion
export { AuditDetail as component };
