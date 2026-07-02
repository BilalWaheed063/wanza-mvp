import { o as __toESM } from "../_runtime.mjs";
import { f as Outlet, g as Link, l as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { E as ChartColumn, _ as ExternalLink, a as Trash2, g as FileText, n as X, s as Send, y as Check } from "../_libs/lucide-react.mjs";
import { n as PageHeader } from "./app-shell-D_W_A8rJ.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as bulkSendProposals, o as updateProposal } from "./proposals.functions-BmgUXKfH.mjs";
import { a as DialogOverlay$1, c as DialogTrigger$1, i as DialogDescription$1, n as DialogClose, o as DialogPortal$1, r as DialogContent$1, s as DialogTitle$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { t as Input } from "./input-DpD-hFos.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Textarea } from "./textarea-TN9TdVg2.mjs";
import { a as listLeads, n as bulkImportLeads, o as upsertLead, r as deleteLead, t as bulkDeleteLeads } from "./leads.functions-B4XXmGMU.mjs";
import { n as CheckboxIndicator, t as Checkbox$1 } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { t as require_papaparse } from "../_libs/papaparse.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads-DSobLTo4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_papaparse = /* @__PURE__ */ __toESM(require_papaparse());
var Checkbox = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox$1, {
	ref,
	className: cn("grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxIndicator, {
		className: cn("grid place-content-center text-current"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
	})
}));
Checkbox.displayName = Checkbox$1.displayName;
var Dialog = Dialog$1;
var DialogTrigger = DialogTrigger$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-5 border border-border bg-card/95 p-6 shadow-premium-lg backdrop-blur-xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-2xl", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-full p-1 text-muted-foreground opacity-70 ring-offset-background cursor-pointer transition-all hover:bg-accent hover:text-foreground hover:opacity-100 focus:outline-none focus:ring-4 focus:ring-ring/15 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("font-display text-xl font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
function LeadsLayout() {
	if (useRouterState({ select: (s) => s.location.pathname }) !== "/leads") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadsList, {});
}
function LeadsList() {
	const list = useServerFn(listLeads);
	const create = useServerFn(upsertLead);
	const bulk = useServerFn(bulkImportLeads);
	const del = useServerFn(deleteLead);
	const bulkDel = useServerFn(bulkDeleteLeads);
	const bulkSend = useServerFn(bulkSendProposals);
	const updProp = useServerFn(updateProposal);
	const qc = useQueryClient();
	const { data, isLoading } = useQuery({
		queryKey: ["leads"],
		queryFn: () => list()
	});
	const [open, setOpen] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		email: "",
		phone: "",
		company: "",
		website: ""
	});
	const [filter, setFilter] = (0, import_react.useState)("");
	const [selectedIds, setSelectedIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [tab, setTab] = (0, import_react.useState)("leads");
	const [proposalModal, setProposalModal] = (0, import_react.useState)(null);
	const [auditModal, setAuditModal] = (0, import_react.useState)(null);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [editProp, setEditProp] = (0, import_react.useState)(null);
	const [savingProp, setSavingProp] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		try {
			await create({ data: form });
			toast.success("Lead added");
			setForm({
				name: "",
				email: "",
				phone: "",
				company: "",
				website: ""
			});
			setOpen(false);
			qc.invalidateQueries({ queryKey: ["leads"] });
		} catch (err) {
			toast.error(err.message);
		}
	}
	function onFile(e) {
		const file = e.target.files?.[0];
		if (!file) return;
		import_papaparse.default.parse(file, {
			header: true,
			skipEmptyLines: true,
			complete: async (res) => {
				const rows = res.data.map((r) => ({
					name: r.name || r.Name || r["Full Name"] || null,
					email: (r.email || r.Email || "").trim(),
					phone: r.phone || r.Phone || null,
					company: r.company || r.Company || null,
					website: r.website || r.Website || r.URL || r.url || null
				})).filter((r) => r.email);
				if (!rows.length) return toast.error("No valid rows. Expected columns: name,email,phone,company,website");
				try {
					const { count } = await bulk({ data: { leads: rows } });
					toast.success(`Imported ${count} leads`);
					qc.invalidateQueries({ queryKey: ["leads"] });
				} catch (err) {
					toast.error(err.message);
				}
			}
		});
	}
	async function onDelete(id, name) {
		if (!window.confirm(`Delete lead "${name || id}"?`)) return;
		try {
			await del({ data: { id } });
			toast.success("Lead deleted");
			qc.invalidateQueries({ queryKey: ["leads"] });
		} catch (err) {
			toast.error(err.message);
		}
	}
	function toggleSelect(id) {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}
	function toggleSelectAll() {
		const visibleIds = rows.map((l) => l.id);
		const allSelected = visibleIds.every((id) => selectedIds.has(id));
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (allSelected) visibleIds.forEach((id) => next.delete(id));
			else visibleIds.forEach((id) => next.add(id));
			return next;
		});
	}
	async function onBulkDelete() {
		if (!selectedIds.size) return;
		if (!window.confirm(`Delete ${selectedIds.size} selected leads?`)) return;
		try {
			await bulkDel({ data: { ids: Array.from(selectedIds) } });
			toast.success(`${selectedIds.size} leads deleted`);
			setSelectedIds(/* @__PURE__ */ new Set());
			qc.invalidateQueries({ queryKey: ["leads"] });
		} catch (err) {
			toast.error(err.message);
		}
	}
	async function onBulkSend() {
		const ids = Array.from(selectedIds);
		if (!ids.length) return;
		if (!window.confirm(`Send proposal emails to ${ids.length} selected leads? Any missing proposals will be generated automatically.`)) return;
		setSending(true);
		try {
			const res = await bulkSend({ data: { leadIds: ids } });
			if (res.failed > 0) toast.warning(`${res.sent} sent, ${res.failed} failed. Check leads for details.`);
			else toast.success(`${res.sent} proposals sent. Leads moved to Follow-up.`);
			setSelectedIds(/* @__PURE__ */ new Set());
			qc.invalidateQueries({ queryKey: ["leads"] });
		} catch (err) {
			toast.error(err.message);
		} finally {
			setSending(false);
		}
	}
	const allLeads = data ?? [];
	const hasSentFirst = (l) => !!l.last_contacted_at || !!l.last_sent_proposal || [
		"contacted",
		"replied",
		"won",
		"lost"
	].includes(l.status);
	const rows = (tab === "leads" ? allLeads.filter((l) => !hasSentFirst(l)) : allLeads.filter((l) => hasSentFirst(l))).filter((l) => {
		if (!filter) return true;
		const q = filter.toLowerCase();
		return [
			l.name,
			l.email,
			l.company,
			l.website
		].some((v) => (v ?? "").toLowerCase().includes(q));
	});
	const leadsCount = allLeads.filter((l) => !hasSentFirst(l)).length;
	const followupsCount = allLeads.filter(hasSentFirst).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Leads",
			description: `${allLeads.length} total · ${leadsCount} active · ${followupsCount} in follow-up`,
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: ".csv",
						className: "hidden",
						onChange: onFile
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "inline-flex items-center h-8 px-3 text-xs font-semibold rounded-lg border border-border bg-card/90 shadow-premium-sm hover:bg-accent hover:text-primary transition-colors",
						children: "Import CSV"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
					open,
					onOpenChange: setOpen,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "premium",
							children: "+ New lead"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Add lead" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submit,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: form.name,
								onChange: (e) => setForm({
									...form,
									name: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "email",
								required: true,
								value: form.email,
								onChange: (e) => setForm({
									...form,
									email: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: form.phone,
								onChange: (e) => setForm({
									...form,
									phone: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Company" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: form.company,
								onChange: (e) => setForm({
									...form,
									company: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Website" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								placeholder: "https://example.com",
								value: form.website,
								onChange: (e) => setForm({
									...form,
									website: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Save"
							}) })
						]
					})] })]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "page-shell space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "inline-flex rounded-2xl border border-border bg-card/75 p-1 shadow-premium-sm backdrop-blur-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							setTab("leads");
							setSelectedIds(/* @__PURE__ */ new Set());
						},
						className: `rounded-xl px-4 py-2 text-sm font-semibold transition-all ${tab === "leads" ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`,
						children: ["Leads ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-1 text-xs",
							children: [
								"(",
								leadsCount,
								")"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							setTab("followups");
							setSelectedIds(/* @__PURE__ */ new Set());
						},
						className: `rounded-xl px-4 py-2 text-sm font-semibold transition-all ${tab === "followups" ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`,
						children: ["Follow-up ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-1 text-xs",
							children: [
								"(",
								followupsCount,
								")"
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 rounded-2xl border border-border bg-card/70 p-4 shadow-premium-sm backdrop-blur-sm md:flex-row md:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Filter…",
						value: filter,
						onChange: (e) => setFilter(e.target.value),
						className: "max-w-sm"
					}), selectedIds.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [tab === "leads" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: onBulkSend,
						disabled: sending,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-1" }),
							" ",
							sending ? "Sending…" : `Send to ${selectedIds.size}`
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "destructive",
						size: "sm",
						onClick: onBulkDelete,
						disabled: sending,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 mr-1" }),
							" Delete ",
							selectedIds.size
						]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "overflow-hidden shadow-premium-md",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm premium-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "premium-table-head text-xs uppercase tracking-[0.14em] text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-2 w-10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										checked: rows.length > 0 && rows.every((l) => selectedIds.has(l.id)),
										onCheckedChange: toggleSelectAll,
										"aria-label": "Select all"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: "Name / Email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: "Company"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: "Website"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: tab === "followups" ? "Next follow-up" : "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right px-4 py-2",
									children: "Score"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right px-4 py-2",
									children: "Actions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-4 py-2 w-10" })
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-border",
							children: [
								isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 8,
									className: "px-4 py-8 text-center text-muted-foreground",
									children: "Loading…"
								}) }),
								!isLoading && rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 8,
									className: "px-4 py-8 text-center text-muted-foreground",
									children: tab === "leads" ? "No active leads — add one above, or import a CSV." : "No leads in follow-up yet. Send proposals from the Leads tab."
								}) }),
								rows.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "transition-colors hover:bg-accent/45",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
												checked: selectedIds.has(l.id),
												onCheckedChange: () => toggleSelect(l.id),
												"aria-label": `Select ${l.name || l.email}`
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-4 py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/leads/$id",
												params: { id: l.id },
												className: "font-semibold text-foreground hover:text-primary hover:underline",
												children: l.name || l.email
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-muted-foreground",
												children: l.email
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground",
											children: l.company || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground truncate max-w-[260px]",
											children: l.website || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: tab === "followups" && l.next_followup ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-mono uppercase text-primary",
													children: ["F", l.next_followup.follow_up_step]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-muted-foreground",
													children: new Date(l.next_followup.scheduled_for).toLocaleDateString()
												})]
											}) : tab === "followups" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-mono uppercase text-muted-foreground",
												children: "contacted"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-mono uppercase",
												children: l.status
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right font-mono",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `px-2 py-0.5 rounded ${l.score == null ? "text-muted-foreground" : l.score >= 70 ? "bg-primary/20 text-primary" : l.score >= 40 ? "bg-warning/15 text-warning" : "bg-destructive/20 text-destructive"}`,
												children: l.score ?? "—"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-end gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													variant: "ghost",
													size: "sm",
													className: "h-7 px-2 text-xs",
													disabled: !l.latest_audit,
													onClick: () => setAuditModal({
														lead: l,
														audit: l.latest_audit
													}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "h-3.5 w-3.5 mr-1" }), " Audit"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													variant: "ghost",
													size: "sm",
													className: "h-7 px-2 text-xs",
													disabled: !l.latest_proposal && !l.last_sent_proposal,
													onClick: () => setProposalModal({
														lead: l,
														proposal: l.last_sent_proposal || l.latest_proposal
													}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3.5 w-3.5 mr-1" }), " Proposal"]
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "icon",
												className: "h-8 w-8 text-muted-foreground hover:text-destructive",
												onClick: () => onDelete(l.id, l.name || l.email),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
											})
										})
									]
								}, l.id))
							]
						})]
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!proposalModal,
			onOpenChange: (o) => {
				if (!o) {
					setProposalModal(null);
					setEditProp(null);
				}
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-3xl max-h-[85vh] overflow-y-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Proposal — ", proposalModal?.lead?.name || proposalModal?.lead?.email] }) }), proposalModal?.proposal ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `font-mono uppercase px-2 py-0.5 rounded ${proposalModal.proposal.status === "sent" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`,
									children: proposalModal.proposal.status
								}),
								proposalModal.proposal.quality_score != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono px-2 py-0.5 rounded bg-success/10 text-success",
									children: [
										"Quality ",
										proposalModal.proposal.quality_score,
										"/100"
									]
								}),
								proposalModal.proposal.sent_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: ["Sent ", new Date(proposalModal.proposal.sent_at).toLocaleString()]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs uppercase tracking-wider text-muted-foreground",
							children: "Subject"
						}), editProp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							value: editProp.subject,
							onChange: (e) => setEditProp({
								...editProp,
								subject: e.target.value
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-medium mt-1",
							children: proposalModal.proposal.subject
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs uppercase tracking-wider text-muted-foreground",
							children: "Body"
						}), editProp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							className: "mt-1 min-h-[280px] font-mono text-sm",
							value: editProp.body_md,
							onChange: (e) => setEditProp({
								...editProp,
								body_md: e.target.value
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 text-sm whitespace-pre-wrap leading-relaxed border border-border rounded-md p-4 bg-muted/20",
							children: proposalModal.proposal.body_md
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, {
							className: "gap-2",
							children: editProp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setEditProp(null),
								disabled: savingProp,
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								disabled: savingProp || !editProp.subject.trim() || !editProp.body_md.trim(),
								onClick: async () => {
									setSavingProp(true);
									try {
										const updated = await updProp({ data: {
											id: proposalModal.proposal.id,
											subject: editProp.subject,
											body_md: editProp.body_md
										} });
										setProposalModal({
											...proposalModal,
											proposal: {
												...proposalModal.proposal,
												...updated
											}
										});
										setEditProp(null);
										qc.invalidateQueries({ queryKey: ["leads"] });
										toast.success("Proposal updated");
									} catch (e) {
										toast.error(e.message);
									} finally {
										setSavingProp(false);
									}
								},
								children: savingProp ? "Saving…" : "Save changes"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/leads/$id",
									params: { id: proposalModal.lead.id },
									children: "Open lead"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: () => setEditProp({
									subject: proposalModal.proposal.subject,
									body_md: proposalModal.proposal.body_md
								}),
								children: "Edit proposal"
							})] })
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-muted-foreground text-sm",
					children: "No proposal yet for this lead."
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!auditModal,
			onOpenChange: (o) => !o && setAuditModal(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-4xl max-h-[85vh] overflow-y-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Audit Report — ", auditModal?.lead?.name || auditModal?.lead?.email] }) }), auditModal?.audit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground",
								children: auditModal.audit.status
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground",
								children: ["Audited ", new Date(auditModal.audit.created_at).toLocaleString()]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 md:grid-cols-5 gap-2 text-center",
							children: [
								{
									label: "Score",
									value: auditModal.audit.score
								},
								{
									label: "Perf",
									value: auditModal.audit.performance_score
								},
								{
									label: "A11y",
									value: auditModal.audit.accessibility_score
								},
								{
									label: "Best Pr.",
									value: auditModal.audit.best_practices_score
								},
								{
									label: "SEO",
									value: auditModal.audit.seo_score
								}
							].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border bg-card/70 p-3 shadow-premium-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `text-2xl font-semibold ${c.value == null ? "text-muted-foreground" : c.value >= 90 ? "text-success" : c.value >= 50 ? "text-warning" : "text-destructive"}`,
									children: c.value ?? "—"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase tracking-wider text-muted-foreground mt-1",
									children: c.label
								})]
							}, c.label))
						}),
						auditModal.audit.final_screenshot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-md overflow-hidden border border-border max-h-72 flex items-center justify-center bg-slate-950/5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: auditModal.audit.final_screenshot,
								alt: "Screenshot",
								className: "max-h-72 w-auto"
							})
						}),
						auditModal.audit.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: auditModal.audit.summary
						}),
						Array.isArray(auditModal.audit.top_issues) && auditModal.audit.top_issues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs uppercase tracking-wider text-muted-foreground mb-2",
							children: "Top issues"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border border border-border rounded-md",
							children: auditModal.audit.top_issues.slice(0, 6).map((i, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2 flex items-start gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `mt-0.5 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ${i.severity === "high" ? "bg-destructive/15 text-destructive" : i.severity === "medium" ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"}`,
									children: i.severity
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-medium",
									children: i.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: i.detail
								})] })]
							}, idx))
						})] }),
						Array.isArray(auditModal.audit.recommendations) && auditModal.audit.recommendations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs uppercase tracking-wider text-muted-foreground mb-2",
							children: "Recommendations"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1 text-sm",
							children: auditModal.audit.recommendations.slice(0, 8).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "→"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r })]
							}, i))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "gap-2",
							children: [
								auditModal.audit.public_report_slug && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `/public-report/${auditModal.audit.public_report_slug}`,
										target: "_blank",
										rel: "noreferrer",
										children: ["Public report ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3 ml-1" })]
									})
								}),
								auditModal.audit.pagespeed_verify_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: auditModal.audit.pagespeed_verify_url,
										target: "_blank",
										rel: "noreferrer",
										children: ["Verify on PageSpeed ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3 ml-1" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/audits/$id",
										params: { id: auditModal.audit.id },
										children: "Full report"
									})
								})
							]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-muted-foreground text-sm",
					children: "No audit yet for this lead."
				})]
			})
		})
	] });
}
//#endregion
export { LeadsLayout as component };
